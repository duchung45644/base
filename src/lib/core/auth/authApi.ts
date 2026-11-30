// The auth endpoints of docs/user-flows.md flows 1–3. Hand-written like refresh in auth.ts:
// they travel with the refresh cookie and no bearer token, so they are not generated clients.
// Errors arrive as ApiError with the backend's machine code; screens turn codes into words.
import { httpRequest, httpRequestWithCookie } from '../../api/transport/http.ts';
import { setAccessToken } from '../session/scope.ts';

export interface MyWorkspace {
	slug: string;
	name: string;
}

export interface MyWorkspaces {
	items: MyWorkspace[];
	/** The slug the user worked in last, kept by the server (no browser storage, ADR 0004). */
	lastUsed: string | null;
}

interface TokenResponse {
	accessToken: string;
}

const JSON_HEADERS = { 'Content-Type': 'application/json' };

function post<T>(url: string, body: object): Promise<T> {
	return httpRequestWithCookie<T>(url, {
		method: 'POST',
		headers: JSON_HEADERS,
		body: JSON.stringify(body)
	});
}

/** Password sign-in. Codes: INVALID_CREDENTIALS, EMAIL_NOT_VERIFIED, RATE_LIMITED. */
export async function createSession(email: string, password: string): Promise<void> {
	const { accessToken } = await post<TokenResponse>('/api/auth/sessions', { email, password });
	setAccessToken(accessToken);
}

/** Ends this session on the server, then forgets the token. */
export async function deleteCurrentSession(): Promise<void> {
	try {
		await httpRequestWithCookie<undefined>('/api/auth/sessions/current', { method: 'DELETE' });
	} finally {
		setAccessToken(null);
	}
}

/** Sign-up. The answer is the same whether or not the email exists. Codes: WEAK_PASSWORD, RATE_LIMITED. */
export function createUser(name: string, email: string, password: string): Promise<void> {
	return post('/api/users', { name, email, password });
}

/** Same answer for any email (no account enumeration). Code: RATE_LIMITED. */
export function createPasswordReset(email: string): Promise<void> {
	return post('/api/auth/password-resets', { email });
}

/** Codes: TOKEN_INVALID, WEAK_PASSWORD. On success the server revokes every session. */
export function confirmPasswordReset(token: string, password: string): Promise<void> {
	return post('/api/auth/password-resets/confirm', { token, password });
}

/** Signs the user in on success. Codes: TOKEN_INVALID, TOKEN_EXPIRED. */
export async function confirmEmailVerification(token: string): Promise<void> {
	const { accessToken } = await post<TokenResponse>('/api/auth/email-verifications/confirm', {
		token
	});
	setAccessToken(accessToken);
}

/** Sends the verification email again. Code: RATE_LIMITED. */
export function createEmailVerification(email: string): Promise<void> {
	return post('/api/auth/email-verifications', { email });
}

/** Google's consent URL; the server keeps state and the PKCE verifier in its cookie. */
export async function getGoogleAuthorizeUrl(next: string): Promise<string> {
	const query = new URLSearchParams({ next });
	const { url } = await httpRequestWithCookie<{ url: string }>(
		`/api/auth/oauth/google/authorize?${query}`
	);
	return url;
}

/** Back from Google. Returns the `next` path the server stored. Code: OAUTH_FAILED. */
export async function completeGoogleSignIn(code: string, state: string): Promise<string> {
	const { accessToken, next } = await post<TokenResponse & { next: string }>(
		'/api/auth/oauth/google/callback',
		{ code, state }
	);
	setAccessToken(accessToken);
	return next;
}

export function listMyWorkspaces(): Promise<MyWorkspaces> {
	return httpRequest<MyWorkspaces>('/api/me/workspaces');
}

/** Code: SLUG_TAKEN, VALIDATION_FAILED. */
export function createWorkspace(name: string, slug: string): Promise<MyWorkspace> {
	return httpRequest<MyWorkspace>('/api/workspaces', {
		method: 'POST',
		headers: JSON_HEADERS,
		body: JSON.stringify({ name, slug })
	});
}

export async function isSlugAvailable(slug: string): Promise<boolean> {
	const query = new URLSearchParams({ slug });
	const { available } = await httpRequest<{ available: boolean }>(
		`/api/workspaces/slug-availability?${query}`
	);
	return available;
}
