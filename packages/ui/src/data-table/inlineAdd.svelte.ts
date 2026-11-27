// How DataTable reaches its inline add input: the "Add row" / "Add sub-row" menu items and
// the group "+" buttons. The input state itself lives in InlineCreate.
import Plus from '@lucide/svelte/icons/plus';
import { uiText } from '../text/uiText.svelte.ts';
import type { RowAction } from './dataTable.types.ts';
import type { FlatItem } from './flattenRows.ts';
import type { InlineCreate } from './inlineCreate.svelte.ts';
import type { RowExpansion } from './rowExpansion.svelte.ts';

export interface InlineAddInput<TRow> {
	create: InlineCreate;
	expansion: RowExpansion<TRow>;
	items: () => FlatItem<TRow>[];
	getRowId: (row: TRow) => string;
	enabled: () => boolean;
	treeMode: () => boolean;
	rowActions: () => RowAction<TRow>[];
}

export class InlineAdd<TRow> {
	readonly #input: InlineAddInput<TRow>;

	constructor(input: InlineAddInput<TRow>) {
		this.#input = input;
	}

	/** The caller's row actions, plus "Add row" (and "Add sub-row" in a tree) when enabled. */
	readonly actions: RowAction<TRow>[] = $derived.by(() => {
		const input = this.#input;
		if (!input.enabled()) return input.rowActions();
		const addRow = {
			label: uiText.current.addRow,
			icon: Plus,
			run: (row: TRow) => this.openFromRow(row)
		};
		const addChild = {
			label: uiText.current.addChild,
			icon: Plus,
			run: (row: TRow) => this.openFromRow(row, true)
		};
		return [...input.rowActions(), addRow, ...(input.treeMode() ? [addChild] : [])];
	});

	/** Row menu: "Add row" below the row, or "Add child" inside it. */
	openFromRow(row: TRow, child = false): void {
		const { items, getRowId, expansion, create } = this.#input;
		const item = items().find((candidate) => candidate.id === getRowId(row));
		if (item?.kind !== 'row') return;
		if (child) expansion.expand(row);
		// Read again: expanding may have drawn the row's children.
		if (child) create.openChild(items(), item);
		else create.openBelow(items(), item);
	}

	/** The input at the end of a group (its header's "+"); a closed group opens first. */
	openInGroup = (groupKey: string | undefined): void => {
		if (groupKey !== undefined) this.#input.expansion.expandGroup(groupKey);
		this.#input.create.openInGroup(this.#input.items(), groupKey);
	};
}
