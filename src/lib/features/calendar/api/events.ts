import { onDomainEvent } from '../../../core/events/bus.ts';
import { queryClient } from '../../../core/query/queryClient.ts';
import { calendarKeys } from './keys.ts';

// Calendar events are derived from task due dates on the server, so any task change may move
// them. The calendar learns of it through the bus — it never imports the task feature.
export function registerCalendarEvents(): () => void {
	return onDomainEvent('task.updated', () => {
		void queryClient.invalidateQueries({ queryKey: calendarKeys.all() });
	});
}
