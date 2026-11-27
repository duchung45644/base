// The public shape of DataTable. It knows rows and columns only — never tasks, people or any
// other business object; a feature maps its data onto these.
import type { Component, Snippet } from 'svelte';
import type { RowGroup } from './flattenRows.ts';

export interface DataColumn<TRow> {
	/** Stable id: the key of sorting, sizing and visibility state. */
	id: string;
	header: string;
	/** What the cell shows; without `cell` it is printed as text. Also what sorting compares,
	 *  unless `sortValue` is given. */
	value?: (row: TRow) => string | number | Date | null | undefined;
	/** Custom cell content. */
	cell?: Snippet<[TRow]>;
	sortValue?: (row: TRow) => string | number | Date | null | undefined;
	/** Width in px; the user may resize it between minSize and maxSize. */
	size?: number;
	minSize?: number;
	maxSize?: number;
	sortable?: boolean;
	/** false: always shown, not listed in the column picker. */
	hideable?: boolean;
	align?: 'start' | 'end' | 'center';
}

export interface RowAction<TRow> {
	label: string;
	icon?: Component;
	tone?: 'default' | 'danger';
	disabled?: (row: TRow) => boolean;
	run: (row: TRow) => void;
}

export interface BulkAction {
	label: string;
	icon?: Component;
	tone?: 'default' | 'danger';
	run: (selectedIds: string[]) => void;
}

export interface SortRule {
	columnId: string;
	descending: boolean;
}

/** Where moved or new rows go. The table never reorders data: the caller puts them there. */
export interface MoveTarget {
	/** New parent row; null = top level. */
	parentId: string | null;
	/** Group the rows land in; undefined when the table is not grouped. */
	groupKey?: string;
	/** Right before this sibling… */
	beforeId?: string;
	/** …or right after it. Neither: at the end of the parent's children (or of the group). */
	afterId?: string;
}

/** A drag drop or Alt+Arrow: `ids` are the moved rows whose parent is not moved with them, in
 *  display order; their children travel along. */
export interface RowMove {
	ids: string[];
	target: MoveTarget;
}

/** What the inline add row hands to `oncreate`. */
export interface RowDraft extends MoveTarget {
	text: string;
}

/** Props of DataTable. */
export interface DataTableProps<TRow> {
	rows: TRow[];
	columns: DataColumn<TRow>[];
	getRowId: (row: TRow) => string;
	/** Accessible name of the grid. */
	label: string;
	/** Row click and Enter. */
	onopen?: (row: TRow) => void;
	/** Items of each row's ⋮ menu. */
	rowActions?: RowAction<TRow>[];
	/** Buttons in the bar shown while rows are selected; with them, rows get checkboxes. */
	bulkActions?: BulkAction[];
	selectable?: boolean;
	/** true: rows arrive sorted by the server; header clicks only update `sorting`. */
	manualSorting?: boolean;
	pinnedColumnIds?: string[];
	sorting?: SortRule[];
	selectedIds?: string[];
	/** Widths the user dragged to, by column id — persist them if you want them kept. */
	columnSizes?: Record<string, number>;
	hiddenColumnIds?: string[];
	empty?: Snippet;
	class?: string;
	/**
	 * Groups the top-level rows: a column id (its value is key and label) or a function.
	 * Rows without a key (empty, null, undefined) share one group labelled "(None)". A function
	 * may also give a `tone` (the colour of the group's label pill) and translated labels.
	 */
	groupBy?: string | ((row: TRow) => RowGroup);
	/** Group keys in display order; unlisted groups follow in order of first appearance.
	 *  A `{ key, label, tone? }` entry names a group that has no rows. */
	groupOrder?: (string | RowGroup)[];
	/** Groups listed in groupOrder show even when empty. */
	showEmptyGroups?: boolean;
	/** Row count per group key when more exist than are loaded (e.g. the server's total). */
	groupTotals?: Record<string, number>;
	collapsedGroupKeys?: string[];
	/** Turns on tree rows. undefined = this row's children are not loaded yet. */
	getChildren?: (row: TRow) => TRow[] | undefined;
	/** Whether a row shows a chevron; defaults to "has loaded children". */
	hasChildren?: (row: TRow) => boolean;
	/** Called once when a row whose children are not loaded is opened; reject to fail. */
	loadChildren?: (row: TRow) => Promise<void>;
	/** Open tree rows; all closed by default. */
	expandedIds?: string[];
	/** Turns on dragging rows (and Alt+ArrowUp/Down). The table only reports the move; the
	 *  caller moves its rows. Off while a sort is on: order is manual only when unsorted. */
	onmove?: (move: RowMove) => void;
	/** Turns on inline add rows. Resolve with the new row's id; reject to keep the text. */
	oncreate?: (draft: RowDraft) => Promise<string>;
}
