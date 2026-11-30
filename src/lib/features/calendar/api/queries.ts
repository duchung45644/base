import { createQuery } from '@tanstack/svelte-query';
import { listCalendarEvents } from '../../../api/generated/spike/client.ts';
import { getWorkspace } from '../../../core/session/session.svelte.ts';
import { calendarKeys } from './keys.ts';

export function createCalendarEventsQuery() {
	return createQuery(() => {
		const workspace = getWorkspace();
		return {
			queryKey: calendarKeys.events(),
			queryFn: ({ signal }) => listCalendarEvents(workspace, { signal })
		};
	});
}
