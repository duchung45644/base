import { formatTime } from '../../../shared/formatTime.ts';
import { createCalendarEventsQuery } from '../api/queries.ts';

/** The agenda screen's data. Construct during component initialisation. */
export class CalendarAgendaState {
	readonly events = createCalendarEventsQuery();

	fetchedAt = $derived(formatTime(this.events.dataUpdatedAt));
}
