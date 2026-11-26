import { formatErrorMessage } from '../../../core/errors/errorMessage.ts';
import { formatTime } from '../../../shared/formatTime.ts';
import { createCalendarEventsQuery } from '../api/queries.ts';

/** The agenda screen's data. Construct during component initialisation. */
export class CalendarAgendaState {
	readonly events = createCalendarEventsQuery();

	fetchedAt = $derived(formatTime(this.events.dataUpdatedAt));
	error = $derived(this.events.isError ? formatErrorMessage(this.events.error) : null);
}
