import { createQuery } from '@tanstack/svelte-query';
import { listCalendarEvents } from '../../../api/generated/spike/client.ts';
import { calendarKeys } from './keys.ts';

export function createCalendarEventsQuery() {
	return createQuery(() => ({
		queryKey: calendarKeys.events(),
		queryFn: ({ signal }) => listCalendarEvents({ signal })
	}));
}
