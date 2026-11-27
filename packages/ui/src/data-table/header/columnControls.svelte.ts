// What the header menu, header drag, "+" and filters do to the column state DataTable exposes
// (order, visibility, pinning, filters). Each change goes through the caller's bindable state.
import { uiText } from '../../text/uiText.svelte.ts';
import { setFilter, toFacetKey } from '../filters/columnFilters.ts';
import {
	neighbourPlace,
	placeColumn,
	resolveColumnOrder,
	type ColumnPlace
} from './columnOrder.ts';
import type { RowData } from '@tanstack/svelte-table';
import type { DataTableInputs, DataTableModel } from '../createDataTable.svelte.ts';
import type { ColumnFilterValue, DataColumn } from '../dataTable.types.ts';
import { buildDefaultLayout } from '../saved-layout/tableLayout.ts';

export interface FacetEntry {
	key: string;
	label: string;
	count: number;
}

export class ColumnControls<TRow extends RowData> {
	readonly #table: DataTableModel<TRow>;
	readonly #input: DataTableInputs<TRow>;
	readonly #facets: () => Record<string, Record<string, number>> | undefined;

	constructor(
		table: DataTableModel<TRow>,
		input: DataTableInputs<TRow>,
		facets: () => Record<string, Record<string, number>> | undefined
	) {
		this.#table = table;
		this.#input = input;
		this.#facets = facets;
	}

	// The derived fields below run lazily, after the constructor; TypeScript cannot tell, so
	// they read the inputs through these methods.
	#state(): DataTableInputs<TRow> {
		return this.#input;
	}

	#model(): DataTableModel<TRow> {
		return this.#table;
	}

	/** Columns on screen that may be reordered: every visible one that is not pinned. */
	readonly movableIds: string[] = $derived.by(() => {
		const pinned = this.#state().pinnedColumnIds();
		return this.#model()
			.getVisibleLeafColumns()
			.map((column) => column.id)
			.filter((id) => !pinned.includes(id));
	});

	/** Hidden columns the user may show again (the "+" and the column picker). */
	readonly hiddenColumns: DataColumn<TRow>[] = $derived.by(() => {
		const hidden = this.#state().hiddenColumnIds();
		return this.#state()
			.columns()
			.filter((column) => column.hideable !== false && hidden.includes(column.id));
	});

	readonly filtersActive: boolean = $derived(this.#state().columnFilters().length > 0);

	isPinned(id: string): boolean {
		return this.#input.pinnedColumnIds().includes(id);
	}

	canMove(id: string, direction: 'left' | 'right'): boolean {
		return neighbourPlace(this.movableIds, id, direction) !== undefined;
	}

	move(id: string, direction: 'left' | 'right'): void {
		const place = neighbourPlace(this.movableIds, id, direction);
		if (place) this.place(id, place);
	}

	place(id: string, place: ColumnPlace): void {
		const order = resolveColumnOrder(
			this.#input.columnOrder(),
			this.#input.columns().map((column) => column.id)
		);
		this.#input.setColumnOrder(placeColumn(order, id, place));
	}

	pin(id: string): void {
		if (!this.isPinned(id)) this.#input.setPinnedColumnIds([...this.#input.pinnedColumnIds(), id]);
	}

	unpin(id: string): void {
		this.#input.setPinnedColumnIds(this.#input.pinnedColumnIds().filter((other) => other !== id));
	}

	hide(id: string): void {
		const hidden = this.#input.hiddenColumnIds();
		if (!hidden.includes(id)) this.#input.setHiddenColumnIds([...hidden, id]);
	}

	/** Shows a hidden column right after `afterId`. */
	insertAfter(id: string, afterId: string): void {
		this.place(id, { afterId });
		this.#input.setHiddenColumnIds(this.#input.hiddenColumnIds().filter((other) => other !== id));
	}

	filterOf(id: string): ColumnFilterValue | undefined {
		return this.#input.columnFilters().find((rule) => rule.columnId === id)?.value;
	}

	setFilter(id: string, value: ColumnFilterValue | undefined): void {
		this.#input.setColumnFilters(setFilter(this.#input.columnFilters(), id, value));
	}

	/** Back to the declared layout: definition order, default widths, default hidden and
	 *  pinned columns. Sorting and filters are not layout and stay. */
	resetLayout(): void {
		const defaults = buildDefaultLayout(this.#input.columns());
		this.#input.setColumnOrder(defaults.columnOrder);
		this.#input.setColumnSizes(defaults.columnSizes);
		this.#input.setHiddenColumnIds(defaults.hiddenColumnIds);
		this.#input.setPinnedColumnIds(defaults.pinnedColumnIds);
	}

	clearFilters(): void {
		this.#input.setColumnFilters([]);
	}

	/** Values of a 'values' filter with their counts among the rows the OTHER filters keep
	 *  (TanStack faceting), or the caller's counts. Chosen values stay listed at 0. */
	facetsOf(column: DataColumn<TRow>): FacetEntry[] {
		const given = this.#facets()?.[column.id];
		const counts: Record<string, number> = { ...given };
		if (!given) {
			const values = this.#table.getColumn(column.id)?.getFacetedUniqueValues();
			for (const [value, count] of values ?? []) {
				const key = toFacetKey(value);
				counts[key] = (counts[key] ?? 0) + count;
			}
		}
		const chosen = this.filterOf(column.id);
		if (Array.isArray(chosen)) for (const key of chosen) counts[key] ??= 0;
		const label = (key: string) =>
			key === '' ? uiText.current.none : (column.filterLabel?.(key) ?? key);
		return Object.entries(counts)
			.map(([key, count]) => ({ key, label: label(key), count }))
			.sort((a, b) =>
				a.key === ''
					? 1
					: b.key === ''
						? -1
						: a.label.localeCompare(b.label, undefined, { numeric: true })
			);
	}
}
