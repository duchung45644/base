// Scope-change notifications. A plain module, not .svelte.ts: the listener set is bookkeeping,
// not reactive state.
import { parseClaims, session, type SessionClaims } from './session.svelte.ts';

type ScopeListener = (claims: SessionClaims | null) => void;
const scopeListeners = new Set<ScopeListener>();

/** Called on every scope change (sign-in, sign-out, workspace switch, user change). */
export function onScopeChange(listener: ScopeListener): () => void {
	scopeListeners.add(listener);
	return () => scopeListeners.delete(listener);
}

/** Stores a new access token; notifies listeners only when user or workspace changed. */
export function setAccessToken(token: string | null): void {
	const before = session.claims;
	session.accessToken = token;
	const after = token ? parseClaims(token) : null;
	if (before?.userId !== after?.userId || before?.workspaceId !== after?.workspaceId) {
		scopeListeners.forEach((listener) => listener(after));
	}
}
