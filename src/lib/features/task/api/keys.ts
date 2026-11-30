import { scopedKey } from '../../../core/query/queryClient.ts';

export const taskKeys = {
	all: () => scopedKey('task'),
	list: () => scopedKey('task', 'list'),
	detail: (key: string) => scopedKey('task', 'detail', key)
};
