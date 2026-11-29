import { listMembers } from '#lib/api/generated/spike/client.ts';
import { queryClient } from '#lib/core/query/queryClient.ts';
import { getWorkspace } from '#lib/core/session/session.svelte.ts';
import type { Person } from '../model/person.types.ts';
import { personKeys } from './keys.ts';

const PAGE_SIZE = 20;
// A member list changes rarely; reopening a picker within a minute reuses the answer.
const STALE_MS = 60_000;

/**
 * Members of the current workspace matching the text, the caller first (the server orders
 * them). Through the query cache, so the same text typed again is not fetched again.
 */
export function searchPeople(query: string, signal: AbortSignal): Promise<Person[]> {
	const text = query.trim();
	const workspace = getWorkspace();
	return queryClient.fetchQuery({
		queryKey: personKeys.search(text),
		queryFn: () => listMembers(workspace, { q: text || undefined, limit: PAGE_SIZE }, { signal }),
		staleTime: STALE_MS,
		// Typing again is the retry (the picker says so); an automatic one would hold "Loading…".
		retry: false
	});
}
