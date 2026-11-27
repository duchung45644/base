// A user's column layout as one serialisable object, and how a saved one meets the columns
// the code declares today (columns are added, removed and renamed between releases).
import type { DataColumn, SortRule } from '../dataTable.types.ts';

/** Bump when the shape changes in a way mergeLayout cannot read; older saves then reset. */
export const TABLE_LAYOUT_VERSION = 1;

export interface TableLayout {
	version: number;
	/** The column ids the layout was saved with: tells a new column from one the user showed. */
	columnIds: string[];
	columnOrder: string[];
	columnSizes: Record<string, number>;
	hiddenColumnIds: string[];
	pinnedColumnIds: string[];
	/** Kept only when the caller chooses to persist the sort with the layout. */
	sorting?: SortRule[];
}

/** Where a layout is kept. The library never stores anything itself: the app passes one in. */
export interface LayoutStore {
	/** Whose layout this is (e.g. user + workspace); null = nobody, nothing is kept. Read in an
	 *  effect: when it changes, the old key's pending save is written and the new key is loaded. */
	key: () => string | null;
	/** undefined when nothing was saved; anything else is checked by mergeLayout. */
	load: (key: string) => Promise<unknown>;
	save: (key: string, layout: TableLayout) => Promise<void>;
}

export function buildDefaultLayout<TRow>(columns: DataColumn<TRow>[]): TableLayout {
	return {
		version: TABLE_LAYOUT_VERSION,
		columnIds: columns.map((column) => column.id),
		columnOrder: [],
		columnSizes: {},
		hiddenColumnIds: columns.filter((column) => column.defaultHidden).map((column) => column.id),
		pinnedColumnIds: columns.filter((column) => column.defaultPinned).map((column) => column.id)
	};
}

const stringsOf = (value: unknown): string[] =>
	Array.isArray(value) ? value.filter((entry): entry is string => typeof entry === 'string') : [];

const unique = (ids: string[]) => [...new Set(ids)];

/** Saved order, plus each new column right after the column it follows in the definitions. */
function mergeOrder(saved: string[], definitionIds: string[]): string[] {
	if (saved.length === 0) return [];
	const order = unique(saved.filter((id) => definitionIds.includes(id)));
	definitionIds.forEach((id, index) => {
		if (order.includes(id)) return;
		const before = definitionIds
			.slice(0, index)
			.reverse()
			.find((other) => order.includes(other));
		order.splice(before === undefined ? 0 : order.indexOf(before) + 1, 0, id);
	});
	return order;
}

function mergeSizes<TRow>(saved: unknown, columns: DataColumn<TRow>[]): Record<string, number> {
	if (typeof saved !== 'object' || saved === null) return {};
	const sizes: Record<string, number> = {};
	for (const column of columns) {
		const size = (saved as Record<string, unknown>)[column.id];
		if (typeof size !== 'number' || !Number.isFinite(size)) continue;
		sizes[column.id] = Math.min(column.maxSize ?? Infinity, Math.max(column.minSize ?? 0, size));
	}
	return sizes;
}

function mergeSorting<TRow>(saved: unknown, columns: DataColumn<TRow>[]): SortRule[] | undefined {
	if (!Array.isArray(saved)) return undefined;
	const sortable = new Set(columns.filter((column) => column.sortable).map((column) => column.id));
	return saved.filter(
		(rule): rule is SortRule =>
			typeof rule === 'object' &&
			rule !== null &&
			sortable.has((rule as SortRule).columnId) &&
			typeof (rule as SortRule).descending === 'boolean'
	);
}

/**
 * A saved layout fitted to today's columns: unknown ids are dropped, sizes clamped, new
 * columns take their default place (and start hidden or pinned when declared so); a missing,
 * malformed or older-version save gives the default layout.
 */
export function mergeLayout<TRow>(saved: unknown, columns: DataColumn<TRow>[]): TableLayout {
	const fallback = buildDefaultLayout(columns);
	if (typeof saved !== 'object' || saved === null) return fallback;
	const record = saved as Record<string, unknown>;
	if (record.version !== TABLE_LAYOUT_VERSION) return fallback;
	const ids = columns.map((column) => column.id);
	const known = new Set(stringsOf(record.columnIds));
	const added = columns.filter((column) => !known.has(column.id));
	const byId = new Map(columns.map((column) => [column.id, column]));
	const keep = (list: string[], allowed: (column: DataColumn<TRow>) => boolean) =>
		unique(list.filter((id) => byId.has(id) && allowed(byId.get(id) as DataColumn<TRow>)));
	const sorting = mergeSorting(record.sorting, columns);
	return {
		version: TABLE_LAYOUT_VERSION,
		columnIds: ids,
		columnOrder: mergeOrder(stringsOf(record.columnOrder), ids),
		columnSizes: mergeSizes(record.columnSizes, columns),
		hiddenColumnIds: [
			...keep(stringsOf(record.hiddenColumnIds), (column) => column.hideable !== false),
			...added.filter((column) => column.defaultHidden).map((column) => column.id)
		],
		pinnedColumnIds: [
			...keep(stringsOf(record.pinnedColumnIds), (column) => column.pinnable !== false),
			...added.filter((column) => column.defaultPinned).map((column) => column.id)
		],
		...(sorting ? { sorting } : {})
	};
}
