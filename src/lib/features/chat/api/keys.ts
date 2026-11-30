import { scopedKey } from '../../../core/query/queryClient.ts';

export const chatKeys = {
	all: () => scopedKey('chat'),
	/** No term and no filter: the prefix of every list, so one invalidation reaches them all. */
	conversations: (term = '', filter = 'all') =>
		term === '' && filter === 'all'
			? scopedKey('chat', 'conversations')
			: scopedKey('chat', 'conversations', { q: term, filter })
};
