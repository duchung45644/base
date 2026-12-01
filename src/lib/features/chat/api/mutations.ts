import { createMutation } from '@tanstack/svelte-query';
import {
	createMessage,
	deleteConversation,
	updateConversation
} from '../../../api/generated/chat/client.ts';
import type { UpdateConversationRequest } from '../../../api/generated/chat/model/index.ts';
import { queryClient } from '../../../core/query/queryClient.ts';
import { getWorkspace } from '../../../core/session/session.svelte.ts';
import { chatKeys } from './keys.ts';

export type ConversationChange = UpdateConversationRequest;

/**
 * Pins, unpins, or marks one conversation read or unread. The lists are refetched afterwards, not
 * patched by hand: a pin moves a row to the top, and a read mark moves it in or out of the Unread
 * tab, so only the server (which also knows the active search and tab) can say where it goes.
 */
export function createUpdateConversationMutation() {
	return createMutation(() => ({
		mutationFn: (vars: { id: string; change: ConversationChange }) =>
			updateConversation(getWorkspace(), vars.id, vars.change),
		onSettled: () => queryClient.invalidateQueries({ queryKey: chatKeys.conversations() })
	}));
}

/** Sends a text message to one conversation. The caller (the state) decides what happens on failure. */
export function createSendMessageMutation(getId: () => string) {
	return createMutation(() => ({
		mutationFn: (text: string) => createMessage(getWorkspace(), getId(), { text }),
		// The conversation's row shows the last message and moves up the list.
		onSuccess: () => queryClient.invalidateQueries({ queryKey: chatKeys.conversations() })
	}));
}

/** Removes a conversation from the caller's own list; the others keep it. */
export function createDeleteConversationMutation() {
	return createMutation(() => ({
		mutationFn: (id: string) => deleteConversation(getWorkspace(), id),
		onSettled: () => queryClient.invalidateQueries({ queryKey: chatKeys.conversations() })
	}));
}
