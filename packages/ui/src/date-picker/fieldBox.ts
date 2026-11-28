// What the date pickers share: the field's look, HeroUI's date input group
// (components/date-input-group.css: borderless, focus ring on focus-within; its invalid and
// disabled states read data-* on the group, bridged here from the inner input), and the
// calendar's first focus.
import { parseDate, type CalendarDate } from '@internationalized/date';

export const FIELD_BOX =
	'date-input-group w-full min-w-0 has-[[aria-invalid=true]]:status-invalid-field has-[input:disabled]:status-disabled';

export const FIELD_ICON_BUTTON =
	'inline-flex size-7 shrink-0 items-center justify-center rounded-xl text-field-placeholder outline-none hover:bg-default-hover hover:text-default-foreground focus-visible:focus-ring disabled:pointer-events-none';

export function toCalendarDate(iso: string | undefined): CalendarDate | undefined {
	return iso ? parseDate(iso) : undefined;
}

/**
 * APG date picker: opening the calendar puts focus on the chosen day (or today), not on the
 * "previous month" button the popover would pick as its first focusable.
 */
export function focusCalendarDay(event: Event, content: HTMLElement | null): void {
	event.preventDefault();
	// The popover asks before the calendar has drawn its days: focus on the next frame.
	requestAnimationFrame(() => {
		const day =
			content?.querySelector<HTMLElement>('[data-bits-day][tabindex="0"]') ??
			content?.querySelector<HTMLElement>('button, [tabindex="0"]');
		day?.focus();
	});
}
