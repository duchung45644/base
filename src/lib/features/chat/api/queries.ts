import {
	createInfiniteQuery,
	infiniteQueryOptions,
	keepPreviousData
} from '@tanstack/svelte-query';
import type { ListConversationsFilter } from '../../../api/generated/chat/model/index.ts';

/** The list's tabs (all, unread, starred, people, ai), as the contract names them. */
export type ConversationFilter = ListConversationsFilter;
import { createQuery } from '@tanstack/svelte-query';
import {
	getConversation,
	listConversations,
	listMessages
} from '../../../api/generated/chat/client.ts';
import { ApiError } from '../../../api/transport/http.ts';
import { queryClient } from '../../../core/query/queryClient.ts';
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

/** One conversation, for the header of its screen. */
export function createConversationQuery(getId: () => string) {
	return createQuery(() => {
		const id = getId();
		return {
			queryKey: chatKeys.conversation(id),
			queryFn: ({ signal }) => getConversation(getWorkspace(), id, { signal })
		};
	});
}

/** A conversation's messages, newest page first; the next page is the older messages. */
const messageListOptions = (id: string) =>
	infiniteQueryOptions({
		queryKey: chatKeys.messages(id),
		initialPageParam: undefined as string | undefined,
		queryFn: ({ pageParam, signal }) =>
			listMessages(getWorkspace(), id, { cursor: pageParam }, { signal }),
		getNextPageParam: (lastPage: { nextCursor?: string }) => lastPage.nextCursor
	});

export function createMessageListQuery(getId: () => string) {
	return createInfiniteQuery(() => messageListOptions(getId()));
}

/** The server answers 404 for a conversation that does not exist and for one the caller is not in. */
export const isNotFoundError = (error: unknown): boolean =>
	error instanceof ApiError && error.status === 404;

const PREFETCH_STALE_MS = 30_000;

/**
 * Loads a conversation's newest messages ahead of the click (the pointer is on its row), so the
 * screen opens with them. Same options as the screen's own query, so it reuses the answer.
 */
export function prefetchMessages(id: string): void {
	void queryClient.prefetchInfiniteQuery({
		...messageListOptions(id),
		pages: 1,
		staleTime: PREFETCH_STALE_MS
	});
}
