// The trigger looks like the Select trigger, with the same focus, invalid and disabled edges.
export const TRIGGER_CLASS =
	'flex min-h-9 w-full min-w-0 items-center justify-between gap-1.5 rounded-field border-(length:--field-border-width) border-field-border bg-field py-1.5 pr-2 pl-2.5 text-left text-sm shadow-field transition-[color,box-shadow] outline-none focus-visible:border-focus focus-visible:ring-1 focus-visible:ring-focus disabled:cursor-not-allowed disabled:bg-default disabled:opacity-70 aria-invalid:border-danger aria-invalid:ring-1 aria-invalid:ring-danger dark:bg-field-border/30';

export const CLEAR_CLASS =
	'absolute top-1/2 right-8 inline-flex size-6 -translate-y-1/2 items-center justify-center rounded-sm text-muted outline-none hover:bg-default hover:text-default-foreground focus-visible:ring-2 focus-visible:ring-focus';

export const CONTENT_CLASS = 'w-(--bits-popover-anchor-width) min-w-56 gap-0 p-0';

/** APG combobox: ArrowDown on the closed trigger opens the list, like Enter and Space do. */
export function openOnArrowDown(event: KeyboardEvent, open: () => void): void {
	if (event.key !== 'ArrowDown') return;
	event.preventDefault();
	open();
}
