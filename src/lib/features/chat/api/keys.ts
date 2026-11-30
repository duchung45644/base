import { scopedKey } from '../../../core/query/queryClient.ts';

export const chatKeys = {
	all: () => scopedKey('chat'),
	conversations: () => scopedKey('chat', 'conversations')
};
