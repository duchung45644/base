// Who is signed in and in which workspace — read from the access token's claims, never
// from a separate header or a guess. The token itself lives only in memory (contract item 6).

export interface SessionClaims {
	userId: string;
	workspaceId: string;
}

export function parseClaims(token: string): SessionClaims | null {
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
