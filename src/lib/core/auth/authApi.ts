// The auth endpoints of docs/user-flows.md flows 1–3. The calls come from the generated client
// (openapi/auth.json, served by the identification service); this file adds the one thing a
// generated function cannot do: hand the access token to the session. Errors arrive as ApiError
// with the backend's machine code and, for VALIDATION_FAILED and CONFLICT, the `field` they are
// about; screens turn them into words.
import * as api from '../../api/generated/auth/client.ts';
import type { NewUser, OAuthProvider } from '../../api/generated/auth/model/index.ts';
import { setAccessToken } from '../session/scope.ts';
import { looksLikePhone, normalizePhone } from './phone.ts';

export type {
	AuthProviders,
	MyWorkspace,
	MyWorkspaces,
	NewUser,
	OAuthProvider
} from '../../api/generated/auth/model/index.ts';

export const OAUTH_PROVIDERS = [
	'google',
	'microsoft',
	'facebook',
	'linkedin',
	'apple'
] as const satisfies readonly OAuthProvider[];

/**
 * Password sign-in. `identifier` is an email, a username or a phone number (as in the old app);
 * the server tells which. Codes: INVALID_CREDENTIALS, EMAIL_NOT_VERIFIED, RATE_LIMITED.
 */
export async function createSession(identifier: string, password: string): Promise<void> {
	// A phone number is looked up as E.164, so "0901…" is sent as "+84901…".
	const sent = looksLikePhone(identifier) ? normalizePhone(identifier) : identifier.trim();
	const { accessToken } = await api.createSession({ identifier: sent, password });
	setAccessToken(accessToken);
}

/** Ends this session on the server, then forgets the token. */
export async function deleteCurrentSession(): Promise<void> {
	try {
		await api.deleteCurrentSession();
	} finally {
		setAccessToken(null);
	}
}

/**
 * Sign-up. The answer is the same whether or not the email exists. Codes: RATE_LIMITED;
 * VALIDATION_FAILED with field `password` (too weak) and CONFLICT with field `username` (taken).
 */
export function createUser(user: NewUser): Promise<void> {
	return api.createUser({
		...user,
		phone: user.phone === undefined ? undefined : normalizePhone(user.phone)
	});
}

/** Same answer for any email (no account enumeration). Code: RATE_LIMITED. */
export function createPasswordReset(email: string): Promise<void> {
	return api.createPasswordReset({ email });
}

/** Codes: TOKEN_INVALID, TOKEN_EXPIRED, VALIDATION_FAILED (field `password`). The server revokes every session. */
export function confirmPasswordReset(token: string, password: string): Promise<void> {
	return api.confirmPasswordReset({ token, password });
}

/**
 * Confirms the address. It does not sign anyone in (nothing here knows the password), so the
 * screen sends the person to sign in. Codes: TOKEN_INVALID, TOKEN_EXPIRED.
 */
export function confirmEmailVerification(token: string): Promise<void> {
	return api.confirmEmailVerification({ token });
}

/** Sends the verification email again. Code: RATE_LIMITED. */
export function createEmailVerification(email: string): Promise<void> {
	return api.createEmailVerification({ email });
}

/** Public: the sign-in screen asks before anyone is signed in. */
export const getAuthProviders = api.listAuthProviders;

/** The provider's consent URL; the server keeps state, PKCE verifier and provider. */
export async function getOAuthAuthorizeUrl(provider: OAuthProvider, next: string): Promise<string> {
	const { url } = await api.getOAuthAuthorizeUrl(provider, { next });
	return url;
}

/**
 * Back from any provider: the server knows which one from `state`, so there is one callback
 * page. Returns the `next` path the server stored. Any failure means the sign-in did not happen.
 */
export async function completeOAuthSignIn(code: string, state: string): Promise<string> {
	const { accessToken, next } = await api.completeOAuthSignIn({ code, state });
	setAccessToken(accessToken);
	return next ?? '/';
}

/** The workspaces the user belongs to, and the slug used last (kept by the server, ADR 0020). */
export const listMyWorkspaces = api.listMyWorkspaces;

/** Tells the server which workspace was just opened, so the next sign-in lands there. */
export function setLastUsedWorkspace(slug: string): Promise<void> {
	return api.setLastUsedWorkspace({ slug });
}

/** Codes: CONFLICT (field `slug`, taken), VALIDATION_FAILED (field `slug` or `name`). */
export function createWorkspace(name: string, slug: string) {
	return api.createWorkspace({ name, slug });
}

export async function isSlugAvailable(slug: string): Promise<boolean> {
	const { available } = await api.getSlugAvailability({ slug });
	return available;
}
