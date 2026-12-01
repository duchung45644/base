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

/**
 * Password sign-in. `identifier` is an email, a username or a phone number (as in the old app);
 * the server tells which. Codes: INVALID_CREDENTIALS, EMAIL_NOT_VERIFIED, RATE_LIMITED.
 */
export async function createSession(identifier: string, password: string): Promise<void> {
	const { accessToken } = await post<TokenResponse>('/api/auth/sessions', {
		identifier,
		password
	});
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

export interface NewUser {
	/** Family name (Vietnamese "Họ"). */
	lastName: string;
	/** Given name (Vietnamese "Tên"). */
	firstName: string;
	username: string;
	phone?: string;
	email: string;
	password: string;
}

/** Sign-up. The answer is the same whether or not the email exists. Codes: WEAK_PASSWORD, USERNAME_TAKEN, RATE_LIMITED. */
export function createUser(user: NewUser): Promise<void> {
	return post('/api/users', user);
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

export const OAUTH_PROVIDERS = ['google', 'microsoft', 'facebook', 'linkedin', 'apple'] as const;
export type OAuthProvider = (typeof OAUTH_PROVIDERS)[number];

export interface AuthProviders {
	/** The providers the CMS turned on, in display order. */
	providers: OAuthProvider[];
	/** CMS setting: an icon with the provider's name, or the icon only. */
	buttonStyle: 'labelled' | 'icon_only';
}

/** Public: the sign-in screen asks before anyone is signed in. */
export function getAuthProviders(): Promise<AuthProviders> {
	return httpRequestWithCookie<AuthProviders>('/api/auth/providers');
}

/** The provider's consent URL; the server keeps state, PKCE verifier and provider in its cookie. */
export async function getOAuthAuthorizeUrl(provider: OAuthProvider, next: string): Promise<string> {
	const query = new URLSearchParams({ next });
	const { url } = await httpRequestWithCookie<{ url: string }>(
		`/api/auth/oauth/${provider}/authorize?${query}`
	);
	return url;
}

/**
 * Back from any provider: the server knows which one from `state`, so there is one callback
 * page. Returns the `next` path the server stored. Code: OAUTH_FAILED.
 */
export async function completeOAuthSignIn(code: string, state: string): Promise<string> {
	const { accessToken, next } = await post<TokenResponse & { next: string }>(
		'/api/auth/oauth/callback',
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
