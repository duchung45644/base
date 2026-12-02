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

function notifyScopeChange(claims: SessionClaims | null): void {
	scopeListeners.forEach((listener) => listener(claims));
}

/** Stores a new access token; notifies listeners only when the signed-in user changed. */
export function setAccessToken(token: string | null): void {
	const before = session.claims;
	session.accessToken = token;
	const after = token ? parseClaims(token) : null;
	if (before?.userId !== after?.userId) notifyScopeChange(after);
}

/** Stores the workspace from the route; notifies listeners only when it changed. */
export function setWorkspace(workspace: string | null): void {
	if (session.workspace === workspace) return;
	session.workspace = workspace;
	notifyScopeChange(session.claims);
}

/** Sets the workspace the shell links to when the route has none. Not a query scope: no notification. */
export function setShellWorkspace(workspace: string | null): void {
	session.shellWorkspace = workspace;
}
