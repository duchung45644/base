// What the date pickers share: the field's look (the same edges as Input: solid ring on focus,
// red when invalid, muted when disabled) and the calendar's first focus.
import { parseDate, type CalendarDate } from '@internationalized/date';

export const FIELD_BOX =
	'flex h-9 w-full min-w-0 items-center rounded-field border-(length:--field-border-width) border-input bg-field shadow-field transition-[color,box-shadow] focus-within:border-ring focus-within:ring-1 focus-within:ring-ring has-[[aria-invalid=true]]:border-destructive has-[[aria-invalid=true]]:ring-1 has-[[aria-invalid=true]]:ring-destructive has-[input:disabled]:cursor-not-allowed has-[input:disabled]:bg-muted has-[input:disabled]:opacity-70 dark:bg-input/30';

export const FIELD_ICON_BUTTON =
	'inline-flex size-7 shrink-0 items-center justify-center rounded-sm text-muted-foreground outline-none hover:bg-accent hover:text-accent-foreground focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none';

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
