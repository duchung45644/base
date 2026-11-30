import { createQuery } from '@tanstack/svelte-query';
import { listConversations } from '../../../api/generated/chat/client.ts';
import { getWorkspace } from '../../../core/session/session.svelte.ts';
import { chatKeys } from './keys.ts';

/** The first page of the caller's conversations; cursor paging comes with its own slice. */
export function createConversationListQuery() {
	return createQuery(() => {
		const workspace = getWorkspace();
		return {
			queryKey: chatKeys.conversations(),
			queryFn: ({ signal }) => listConversations(workspace, {}, { signal })
		};
	});
}
