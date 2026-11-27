// The public shape of DataTable. It knows rows and columns only — never tasks, people or any
// other business object; a feature maps its data onto these.
import type { Component, Snippet } from 'svelte';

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
