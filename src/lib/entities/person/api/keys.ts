import { scopedKey } from '#lib/core/query/queryClient.ts';

export const personKeys = {
	all: () => scopedKey('person'),
	search: (query: string) => scopedKey('person', 'search', query)
};
