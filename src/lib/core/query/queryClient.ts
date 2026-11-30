import { MutationCache, QueryCache, QueryClient } from '@tanstack/svelte-query';
import { ApiError } from '../../api/transport/http.ts';
import { reportError } from '../monitoring/monitoring.ts';
import { session } from '../session/session.svelte.ts';

const FIVE_MINUTES_MS = 5 * 60 * 1000;
const MAX_RETRIES = 3;

/** A 4xx answer is final (not found, not allowed): retrying only keeps the screen on "loading". */
export function shouldRetryQuery(failureCount: number, error: unknown): boolean {
	if (error instanceof ApiError && error.status >= 400 && error.status < 500) return false;
	return failureCount < MAX_RETRIES;
}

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
	defaultOptions: {
		queries: { staleTime: 30_000, gcTime: FIVE_MINUTES_MS, retry: shouldRetryQuery }
	}
});

/**
 * Every query key starts with [userId, workspace]. Data of one workspace can never be served
 * under another's key, even before the cache is cleared on a switch.
 * Read inside a createQuery accessor, so keys follow the session reactively.
 */
export function scopedKey(...parts: readonly unknown[]): readonly unknown[] {
	const claims = session.claims;
	const { workspace } = session;
	if (!claims || !workspace) throw new Error('scopedKey() called without a session or workspace');
	return [claims.userId, workspace, ...parts];
}
