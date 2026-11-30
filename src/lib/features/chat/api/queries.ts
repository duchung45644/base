import { createInfiniteQuery, keepPreviousData } from '@tanstack/svelte-query';
import type { ListConversationsFilter } from '../../../api/generated/chat/model/index.ts';

/** The list's tabs (all, unread, starred, people, ai), as the contract names them. */
export type ConversationFilter = ListConversationsFilter;
import { listConversations } from '../../../api/generated/chat/client.ts';
import { getWorkspace } from '../../../core/session/session.svelte.ts';
import { chatKeys } from './keys.ts';

/**
 * The caller's conversations, one page per request, the next page named by the server's cursor.
 * `getTerm` and `getFilter` are read inside the query, so a new term is a new key (and a new first page); the
 * previous rows stay on screen until the new ones arrive, instead of flashing a skeleton.
 */
export function createConversationListQuery(
	getTerm: () => string,
	getFilter: () => ConversationFilter
) {
	return createInfiniteQuery(() => {
		const workspace = getWorkspace();
		const term = getTerm();
		const filter = getFilter();
		return {
			queryKey: chatKeys.conversations(term, filter),
			placeholderData: keepPreviousData,
			initialPageParam: undefined as string | undefined,
			queryFn: ({ pageParam, signal }) =>
				listConversations(
					workspace,
					{ cursor: pageParam, q: term === '' ? undefined : term, filter },
					{ signal }
				),
			getNextPageParam: (lastPage) => lastPage.nextCursor
		};
	});
}
