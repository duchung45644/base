// Builds the TanStack table behind DataTable. TanStack owns the row models (filtered, faceted,
// sorted, selected, sized, ordered); this file translates between its state shapes and the plain
// ones DataTable exposes.
import {
	columnFacetingFeature,
	columnFilteringFeature,
	columnOrderingFeature,
	createFacetedRowModel,
	createFacetedUniqueValues,
	createFilteredRowModel,
	type ColumnFiltersState,
	type ColumnPinningState,
	type RowModel,
	type Table,
	type TableFeatures,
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
import { dataTableFilterFns, FILTER_FN_BY_KIND } from './filters/columnFilters.ts';
import type {
	ColumnFilterRule,
	ColumnFilterValue,
	DataColumn,
	SortRule
} from './dataTable.types.ts';
import { keepWithAncestors } from './filters/filterContext.ts';

/** TanStack's filtered rows, plus the ancestors of each match (filterContext.ts). */
function createContextFilteredRowModel(parentOf: () => ReadonlyMap<string, string>) {
	return <TFeatures extends TableFeatures, TRow extends RowData>(table: Table<TFeatures, TRow>) => {
		const filtered = createFilteredRowModel<TFeatures, TRow>()(table);
		type Model = RowModel<TFeatures, TRow>;
		let last: { model: Model; parents: ReadonlyMap<string, string> } | undefined;
		let result: Model | undefined;
		return (): Model => {
			const model = filtered();
			const parents = parentOf();
			if (result && last?.model === model && last.parents === parents) return result;
			last = { model, parents };
			// No grouping feature: the rows before filtering are the core rows.
			const pre = table.getCoreRowModel();
			if (model === pre || parents.size === 0) return (result = model);
			const rows = keepWithAncestors(pre.rows, new Set(model.rows.map((row) => row.id)), parents);
			return (result = {
				rows,
				flatRows: rows,
				rowsById: Object.fromEntries(rows.map((row) => [row.id, row]))
			});
		};
	};
}

function buildFeatures(parentOf: () => ReadonlyMap<string, string>) {
	return tableFeatures({
		columnSizingFeature,
		columnResizingFeature,
		columnVisibilityFeature,
		columnPinningFeature,
		rowSelectionFeature,
		rowSortingFeature,
		sortedRowModel: createSortedRowModel(),
		columnOrderingFeature,
		columnFilteringFeature,
		columnFacetingFeature,
		filteredRowModel: createContextFilteredRowModel(parentOf),
		facetedRowModel: createFacetedRowModel(),
		facetedUniqueValues: createFacetedUniqueValues(),
		filterFns: dataTableFilterFns,
		sortFns: { alphanumeric: sortFn_alphanumeric, basic: sortFn_basic, datetime: sortFn_datetime }
	});
}

export type DataTableFeatures = ReturnType<typeof buildFeatures>;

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
	setPinnedColumnIds: (next: string[]) => void;
	columnOrder: () => string[];
	setColumnOrder: (next: string[]) => void;
	columnFilters: () => ColumnFilterRule[];
	setColumnFilters: (next: ColumnFilterRule[]) => void;
	manualFiltering: () => boolean;
	/** Parent id of each child row: a filter keeps the ancestors of the rows it matches. */
	parentOf: () => ReadonlyMap<string, string>;
}

const resolve = <T>(updater: Updater<T>, current: T): T =>
	typeof updater === 'function' ? (updater as (old: T) => T)(current) : updater;

export function toSortingState(rules: SortRule[]): SortingState {
	return rules.map((rule) => ({ id: rule.columnId, desc: rule.descending }));
}

export function toSortRules(state: SortingState): SortRule[] {
	return state.map((entry) => ({ columnId: entry.id, descending: entry.desc }));
}

export function toFiltersState(rules: ColumnFilterRule[]): ColumnFiltersState {
	return rules.map((rule) => ({ id: rule.columnId, value: rule.value }));
}

export function toFilterRules(state: ColumnFiltersState): ColumnFilterRule[] {
	return state.map((entry) => ({ columnId: entry.id, value: entry.value as ColumnFilterValue }));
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
			enableColumnFilter: column.filter !== undefined,
			filterFn: column.filter ? FILTER_FN_BY_KIND[column.filter] : undefined,
			sortUndefined: 'last' as const,
			// Every column sorts ascending first; TanStack's default flips numbers to descending first.
			sortDescFirst: false
		};
	});
}

export function createDataTable<TRow extends RowData>(input: DataTableInputs<TRow>) {
	return createTable({
		features: buildFeatures(input.parentOf),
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
		get manualFiltering() {
			return input.manualFiltering();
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
			},
			get columnOrder() {
				return input.columnOrder();
			},
			get columnFilters() {
				return toFiltersState(input.columnFilters());
			}
		},
		onColumnOrderChange: (next: Updater<string[]>) =>
			input.setColumnOrder(resolve(next, input.columnOrder())),
		onColumnFiltersChange: (next: Updater<ColumnFiltersState>) =>
			input.setColumnFilters(toFilterRules(resolve(next, toFiltersState(input.columnFilters())))),
		onColumnPinningChange: (next: Updater<ColumnPinningState>) =>
			input.setPinnedColumnIds(
				resolve(next, { start: input.pinnedColumnIds(), end: [] }).start ?? []
			),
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
