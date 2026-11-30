// The trigger is HeroUI's select trigger (components/select.css), with the same bridged invalid
// state as the Select part: bits-ui puts aria-invalid on the trigger itself.
export const TRIGGER_CLASS =
	'select__trigger w-full min-w-0 items-center justify-between gap-1.5 text-start aria-invalid:status-invalid-field aria-invalid:bg-field-focus';

// HeroUI's select clear button (round, hover fill), placed by us before the chevron.
export const CLEAR_CLASS = 'select__clear-button absolute top-1/2 right-8 -translate-y-1/2';

export const CONTENT_CLASS = 'w-(--bits-popover-anchor-width) min-w-56 gap-0 p-0';

/** APG combobox: ArrowDown on the closed trigger opens the list, like Enter and Space do. */
export function openOnArrowDown(event: KeyboardEvent, open: () => void): void {
	if (event.key !== 'ArrowDown') return;
	event.preventDefault();
	open();
}
