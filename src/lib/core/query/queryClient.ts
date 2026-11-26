import { QueryClient } from '@tanstack/svelte-query';
import { session } from '../session/session.svelte.ts';

const FIVE_MINUTES_MS = 5 * 60 * 1000;

export const queryClient = new QueryClient({
	defaultOptions: { queries: { staleTime: 30_000, gcTime: FIVE_MINUTES_MS } }
});

/**
 * Every query key starts with [userId, workspaceId]. Data of one workspace can never be served
 * under another's key, even before the cache is cleared on a switch.
 * Read inside a createQuery accessor, so keys follow the session reactively.
 */
export function scopedKey(...parts: readonly unknown[]): readonly unknown[] {
	const claims = session.claims;
	if (!claims) throw new Error('scopedKey() called without a session');
	return [claims.userId, claims.workspaceId, ...parts];
}
