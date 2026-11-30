// Who is signed in — read from the access token's identity claims. The token itself lives only
// in memory (contract item 6). Workspace scope comes from the app URL (ADR 0019), not the token.

export interface SessionClaims {
	userId: string;
}

export function parseClaims(token: string): SessionClaims | null {
	const payload = token.split('.')[1];
	if (!payload) return null;
	try {
		const claims: unknown = JSON.parse(atob(payload.replace(/-/g, '+').replace(/_/g, '/')));
		if (typeof claims !== 'object' || claims === null) return null;
		const { sub } = claims as Record<string, unknown>;
		return typeof sub === 'string' ? { userId: sub } : null;
	} catch {
		return null;
	}
}

class Session {
	accessToken = $state<string | null>(null);
	claims = $derived(this.accessToken ? parseClaims(this.accessToken) : null);
	/** The workspace from the current route; null when outside a workspace route. */
	workspace = $state<string | null>(null);
}

export const session = new Session();

/** The workspace of the current route; throws outside a workspace route (a caller bug). */
export function getWorkspace(): string {
	if (!session.workspace) throw new Error('No workspace: called outside a /:workspace route');
	return session.workspace;
}
