import { scopedKey } from '../../../core/query/queryClient.ts';

export const chatKeys = {
	all: () => scopedKey('chat'),
	/** No term: the prefix of every list, searches included, so one invalidation reaches them all. */
	conversations: (term = '') =>
		term === ''
			? scopedKey('chat', 'conversations')
			: scopedKey('chat', 'conversations', { q: term })
};
