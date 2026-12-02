// The only place that calls fetch. It knows nothing of core/auth: core injects the token
// source at boot through configureHttp(), so this layer never imports upward.

export interface HttpConfig {
	getToken: () => string | null;
	/** Gets a new access token (the refresh token travels in an httpOnly cookie). Null = session over. */
	refresh: () => Promise<string | null>;
	onAuthFail: () => void;
}

/** Every non-2xx response becomes this. `code` is the backend's machine code, never display text. */
export class ApiError extends Error {
	constructor(
		readonly status: number,
		readonly code: string,
		/** From the Retry-After header (RATE_LIMITED); null when the server sent none. */
		readonly retryAfterSeconds: number | null = null,
		/** The field a VALIDATION_FAILED or CONFLICT is about (camelCase); null for every other code. */
		readonly field: string | null = null
	) {
		super(`${status} ${code}`);
		this.name = 'ApiError';
	}
}

let config: HttpConfig | null = null;

export function configureHttp(next: HttpConfig): void {
	config = next;
}

async function send(url: string, init: RequestInit, token: string | null): Promise<Response> {
	const headers = new Headers(init.headers);
	if (token) headers.set('Authorization', `Bearer ${token}`);
	return fetch(url, { ...init, headers, credentials: 'include' });
}

async function parseError(response: Response): Promise<ApiError> {
	const body: unknown = await response.json().catch(() => null);
	const code =
		typeof body === 'object' && body !== null && 'error' in body && typeof body.error === 'string'
			? body.error
			: 'UNKNOWN';
	// Retry-After is delta-seconds here; the HTTP-date form is not used by our backend.
	const retryAfter = Number.parseInt(response.headers.get('Retry-After') ?? '', 10);
	const field =
		typeof body === 'object' && body !== null && 'field' in body && typeof body.field === 'string'
			? body.field
			: null;
	return new ApiError(response.status, code, Number.isNaN(retryAfter) ? null : retryAfter, field);
}

/** A success may carry no body (204, or 202 for "we will email it"); only a body is parsed. */
async function parseSuccess<T>(response: Response): Promise<T> {
	const text = response.status === 204 ? '' : await response.text();
	return (text === '' ? undefined : JSON.parse(text)) as T;
}

/** Orval mutator: generated functions call this with the spec's url and request init. */
export async function httpRequest<T>(url: string, init: RequestInit = {}): Promise<T> {
	if (!config) throw new Error('configureHttp() was not called before the first request');

	let response = await send(url, init, config.getToken());
	if (response.status === 401) {
		const fresh = await config.refresh();
		if (!fresh) {
			config.onAuthFail();
			throw await parseError(response);
		}
		response = await send(url, init, fresh);
	}
	if (!response.ok) throw await parseError(response);

	// The generic is the spec's success body; the spec is the contract, so it is trusted here.
	return parseSuccess<T>(response);
}

/**
 * For the auth endpoints themselves (sign-in, refresh, password reset…): no bearer token, no refresh
 * retry — the refresh token travels in its httpOnly cookie.
 */
export async function httpRequestWithCookie<T>(url: string, init: RequestInit = {}): Promise<T> {
	const response = await send(url, init, null);
	if (!response.ok) throw await parseError(response);
	return parseSuccess<T>(response);
}
