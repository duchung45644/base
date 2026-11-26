// Who is signed in and in which workspace — read from the access token's claims, never
// from a separate header or a guess. The token itself lives only in memory (contract item 6).

export interface SessionClaims {
	userId: string;
	workspaceId: string;
}

function parseClaims(token: string): SessionClaims | null {
	const payload = token.split('.')[1];
	if (!payload) return null;
	try {
		const claims: unknown = JSON.parse(atob(payload.replace(/-/g, '+').replace(/_/g, '/')));
		if (typeof claims !== 'object' || claims === null) return null;
		const { sub, workspaceId } = claims as Record<string, unknown>;
		return typeof sub === 'string' && typeof workspaceId === 'string'
			? { userId: sub, workspaceId }
			: null;
	} catch {
		return null;
	}
}

class Session {
	accessToken = $state<string | null>(null);
	claims = $derived(this.accessToken ? parseClaims(this.accessToken) : null);
}

export const session = new Session();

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
