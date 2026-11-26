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
