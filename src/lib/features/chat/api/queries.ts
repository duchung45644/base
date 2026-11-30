import { createInfiniteQuery } from '@tanstack/svelte-query';
import { listConversations } from '../../../api/generated/chat/client.ts';
import { getWorkspace } from '../../../core/session/session.svelte.ts';
import { chatKeys } from './keys.ts';

/** The caller's conversations, one page per request, the next page named by the server's cursor. */
export function createConversationListQuery() {
	return createInfiniteQuery(() => {
		const workspace = getWorkspace();
		return {
			queryKey: chatKeys.conversations(),
			initialPageParam: undefined as string | undefined,
			queryFn: ({ pageParam, signal }) =>
				listConversations(workspace, { cursor: pageParam }, { signal }),
			getNextPageParam: (lastPage) => lastPage.nextCursor
		};
	});
}
