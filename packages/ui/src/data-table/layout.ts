// Column geometry shared by header and rows, so both lay out on one grid.

/** Width of the leading checkbox column and the trailing ⋮ column. */
export const SELECTION_COLUMN_PX = 40;
export const ACTIONS_COLUMN_PX = 44;
/** Fixed row height: the virtualizer and the CSS must agree on it. */
export const ROW_HEIGHT_PX = 40;
/** Indent per tree level in the first column. */
export const INDENT_PX = 20;

export function buildGridTemplate(
	sizes: number[],
	selectable: boolean,
	withActions: boolean
): string {
	return [
		selectable ? `${SELECTION_COLUMN_PX}px` : '',
		...sizes.map((size) => `${size}px`),
		withActions ? `${ACTIONS_COLUMN_PX}px` : ''
	]
		.filter(Boolean)
		.join(' ');
}

/** Total width of the grid: every column plus the checkbox and ⋮ columns. */
export function buildGridWidth(sizes: number[], selectable: boolean, withActions: boolean): number {
	return (
		sizes.reduce((sum, size) => sum + size, 0) +
		(selectable ? SELECTION_COLUMN_PX : 0) +
		(withActions ? ACTIONS_COLUMN_PX : 0)
	);
}

/** Sticky offset of a pinned column: everything pinned before it, plus the checkbox column. */
export function buildPinnedStyle(start: number | false, selectable: boolean): string {
	if (start === false) return '';
	const left = start + (selectable ? SELECTION_COLUMN_PX : 0);
	return `position: sticky; left: ${left}px; z-index: 1;`;
}
