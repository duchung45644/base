import { createInfiniteQuery, keepPreviousData } from '@tanstack/svelte-query';
import { listConversations } from '../../../api/generated/chat/client.ts';
import { getWorkspace } from '../../../core/session/session.svelte.ts';
import { chatKeys } from './keys.ts';

/**
 * The caller's conversations, one page per request, the next page named by the server's cursor.
 * `getTerm` is read inside the query, so a new term is a new key (and a new first page); the
 * previous rows stay on screen until the new ones arrive, instead of flashing a skeleton.
 */
export function createConversationListQuery(getTerm: () => string) {
	return createInfiniteQuery(() => {
		const workspace = getWorkspace();
		const term = getTerm();
		return {
			queryKey: chatKeys.conversations(term),
			placeholderData: keepPreviousData,
			initialPageParam: undefined as string | undefined,
			queryFn: ({ pageParam, signal }) =>
				listConversations(
					workspace,
					{ cursor: pageParam, q: term === '' ? undefined : term },
					{ signal }
				),
			getNextPageParam: (lastPage) => lastPage.nextCursor
		};
	});
}
