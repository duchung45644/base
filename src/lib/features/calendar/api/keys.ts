import { scopedKey } from '../../../core/query/queryClient.ts';

export const calendarKeys = {
	all: () => scopedKey('calendar'),
	events: () => scopedKey('calendar', 'events')
};
