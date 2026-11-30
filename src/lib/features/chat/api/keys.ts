import { scopedKey } from '../../../core/query/queryClient.ts';

export const chatKeys = {
	/** One conversation for its header; under `conversations` so a pin or read mark refreshes it. */
	conversation: (id: string) => scopedKey('chat', 'conversations', 'detail', id),
	messages: (id: string) => scopedKey('chat', 'messages', id),
	all: () => scopedKey('chat'),
	/** No term and no filter: the prefix of every list, so one invalidation reaches them all. */
	conversations: (term = '', filter = 'all') =>
		term === '' && filter === 'all'
			? scopedKey('chat', 'conversations')
			: scopedKey('chat', 'conversations', { q: term, filter })
};
