import { MutationCache, QueryCache, QueryClient } from '@tanstack/svelte-query';
import { reportError } from '../monitoring/monitoring.ts';
import { session } from '../session/session.svelte.ts';

const FIVE_MINUTES_MS = 5 * 60 * 1000;

// Query and mutation failures are caught by TanStack and shown on screen, so they never reach
// the global error handlers; report them here (expected 4xx answers are filtered out there).
export const queryClient = new QueryClient({
	queryCache: new QueryCache({
		onError: (error, query) => reportError(error, { queryKey: query.queryKey })
	}),
	mutationCache: new MutationCache({
		onError: (error, _variables, _context, mutation) =>
			reportError(error, { mutationKey: mutation.options.mutationKey })
	}),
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
