// Builds the TanStack table behind DataTable. TanStack owns the row models (sorted, selected,
// sized); this file translates between its state shapes and the plain ones DataTable exposes.
import {
	columnPinningFeature,
	columnResizingFeature,
	columnSizingFeature,
	columnVisibilityFeature,
	createSortedRowModel,
	createTable,
	rowSelectionFeature,
	rowSortingFeature,
	sortFn_alphanumeric,
	sortFn_basic,
	sortFn_datetime,
	tableFeatures,
	type RowData,
	type RowSelectionState,
	type SortingState,
	type Updater
} from '@tanstack/svelte-table';
import type { DataColumn, SortRule } from './dataTable.types.ts';

export const dataTableFeatures = tableFeatures({
	columnSizingFeature,
	columnResizingFeature,
	columnVisibilityFeature,
	columnPinningFeature,
	rowSelectionFeature,
	rowSortingFeature,
	sortedRowModel: createSortedRowModel(),
	sortFns: { alphanumeric: sortFn_alphanumeric, basic: sortFn_basic, datetime: sortFn_datetime }
});

const DEFAULT_SIZE = 160;
const DEFAULT_MIN_SIZE = 60;

/** Everything a host may read or control; DataTable binds each to a prop. */
export interface DataTableInputs<TRow extends RowData> {
	rows: () => TRow[];
	columns: () => DataColumn<TRow>[];
	getRowId: (row: TRow) => string;
	/** true: rows arrive already sorted (the server sorts); clicks only change `sorting`. */
	manualSorting: () => boolean;
	pinnedColumnIds: () => string[];
	sorting: () => SortRule[];
	setSorting: (next: SortRule[]) => void;
	selectedIds: () => string[];
	setSelectedIds: (next: string[]) => void;
	columnSizes: () => Record<string, number>;
	setColumnSizes: (next: Record<string, number>) => void;
	hiddenColumnIds: () => string[];
	setHiddenColumnIds: (next: string[]) => void;
}

const resolve = <T>(updater: Updater<T>, current: T): T =>
	typeof updater === 'function' ? (updater as (old: T) => T)(current) : updater;

export function toSortingState(rules: SortRule[]): SortingState {
	return rules.map((rule) => ({ id: rule.columnId, desc: rule.descending }));
}

export function toSortRules(state: SortingState): SortRule[] {
	return state.map((entry) => ({ columnId: entry.id, descending: entry.desc }));
}

export function toSelectionState(ids: string[]): RowSelectionState {
	return Object.fromEntries(ids.map((id) => [id, true]));
}

export function toSelectedIds(state: RowSelectionState): string[] {
	return Object.keys(state).filter((id) => state[id]);
}

function toColumnDefs<TRow extends RowData>(columns: DataColumn<TRow>[]) {
	return columns.map((column) => {
		const read = column.sortValue ?? column.value;
		return {
			id: column.id,
			header: column.header,
			accessorFn: (row: TRow) => read?.(row) ?? null,
			size: column.size ?? DEFAULT_SIZE,
			minSize: column.minSize ?? DEFAULT_MIN_SIZE,
			maxSize: column.maxSize,
			enableSorting: column.sortable ?? false,
			enableHiding: column.hideable ?? true,
			sortUndefined: 'last' as const,
			// Every column sorts ascending first; TanStack's default flips numbers to descending first.
			sortDescFirst: false
		};
	});
}

export function createDataTable<TRow extends RowData>(input: DataTableInputs<TRow>) {
	return createTable({
		features: dataTableFeatures,
		get columns() {
			return toColumnDefs(input.columns());
		},
		get data() {
			return input.rows();
		},
		getRowId: (row: TRow) => input.getRowId(row),
		get manualSorting() {
			return input.manualSorting();
		},
		enableMultiSort: true,
		enableSubRowSelection: false,
		columnResizeMode: 'onChange' as const,
		state: {
			get sorting() {
				return toSortingState(input.sorting());
			},
			get rowSelection() {
				return toSelectionState(input.selectedIds());
			},
			get columnSizing() {
				return input.columnSizes();
			},
			get columnVisibility() {
				return Object.fromEntries(input.hiddenColumnIds().map((id) => [id, false]));
			},
			get columnPinning() {
				return { start: input.pinnedColumnIds(), end: [] };
			}
		},
		onSortingChange: (next: Updater<SortingState>) =>
			input.setSorting(toSortRules(resolve(next, toSortingState(input.sorting())))),
		onRowSelectionChange: (next: Updater<RowSelectionState>) =>
			input.setSelectedIds(toSelectedIds(resolve(next, toSelectionState(input.selectedIds())))),
		onColumnSizingChange: (next: Updater<Record<string, number>>) =>
			input.setColumnSizes(resolve(next, input.columnSizes())),
		onColumnVisibilityChange: (next: Updater<Record<string, boolean>>) => {
			const current = Object.fromEntries(input.hiddenColumnIds().map((id) => [id, false]));
			const visibility = resolve(next, current);
			input.setHiddenColumnIds(Object.keys(visibility).filter((id) => visibility[id] === false));
		}
	});
}

export type DataTableModel<TRow extends RowData> = ReturnType<typeof createDataTable<TRow>>;
