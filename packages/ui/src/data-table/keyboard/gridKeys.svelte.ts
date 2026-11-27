// DataTable's key handler: hands the table's live state and actions to dispatchGridKey.
import type { Row, RowData } from '@tanstack/svelte-table';
import type { DataTableFeatures } from '../createDataTable.svelte.ts';
import type { RowMove } from '../dataTable.types.ts';
import { resolveKeyboardMove } from '../drag/dropTarget.ts';
import type { EditFlow } from '../editing/editFlow.svelte.ts';
import type { FlatItem } from '../body/flattenRows.ts';
import type { GridFocus } from './gridFocus.svelte.ts';
import { dispatchGridKey } from './gridKeyDispatch.ts';
import { INPUT_ITEM_ID } from '../inline-add/inlineItems.ts';
import type { RowExpansion } from '../tree/rowExpansion.svelte.ts';

export interface GridKeysInput<TRow extends RowData> {
	items: () => FlatItem<TRow>[];
	focus: GridFocus<TRow>;
	expansion: RowExpansion<TRow>;
	edit: EditFlow<TRow>;
	treeMode: () => boolean;
	grouped: () => boolean;
	selectable: () => boolean;
	selectedIds: () => string[];
	setSelectedIds: (ids: string[]) => void;
	/** Rows on screen that select-all covers. */
	matchIds: () => string[];
	columnIds: () => string[];
	modelRowsById: () => Map<string, Row<DataTableFeatures, TRow>>;
	onopen: () => ((row: TRow) => void) | undefined;
	/** Set while rows may be moved (Alt+Arrow). */
	onmove: () => ((move: RowMove) => void) | undefined;
	/** Set while rows may be added inline. */
	openAdd: () => ((groupKey: string | undefined) => void) | undefined;
	scrollToIndex: (index: number) => void;
	domPrefix: string;
}

export class GridKeys<TRow extends RowData> {
	readonly #input: GridKeysInput<TRow>;

	constructor(input: GridKeysInput<TRow>) {
		this.#input = input;
	}

	moveTo = (index: number, anchor: boolean): void => {
		this.#input.focus.set(index, anchor);
		this.#input.scrollToIndex(index);
	};

	handle = (event: KeyboardEvent): void => {
		const input = this.#input;
		const { focus, expansion, edit } = input;
		const items = input.items();
		const onmove = input.onmove();
		dispatchGridKey(event, {
			items,
			activeIndex: focus.activeIndex,
			anchorIndex: focus.anchorIndex,
			treeMode: input.treeMode(),
			grouped: input.grouped(),
			selectable: input.selectable(),
			selectedIds: input.selectedIds(),
			visibleRowIds: input.matchIds(),
			setSelectedIds: input.setSelectedIds,
			moveTo: this.moveTo,
			toggleRowSelected: (id) => input.modelRowsById().get(id)?.toggleSelected(),
			openRow: (id) => {
				const row = input.modelRowsById().get(id);
				if (row) input.onopen()?.(row.original);
			},
			expandRow: (row) => expansion.expand(row),
			collapseRow: (id) => expansion.collapse(id),
			toggleGroup: (key) => expansion.toggleGroup(key),
			moveRow: onmove
				? (index, direction) => {
						const target = resolveKeyboardMove(items, index, direction);
						const id = items[index]?.id;
						if (target && id !== undefined) onmove({ ids: [id], target });
					}
				: undefined,
			openAdd: input.openAdd(),
			columnIds: input.columnIds(),
			activeColumnId: focus.activeColumnId,
			setActiveColumn: (id) => (focus.activeColumnId = id),
			startEdit: (_id, columnId) => edit.start(focus.activeIndex, columnId),
			focusInput: () =>
				document
					.getElementById(`${input.domPrefix}-${INPUT_ITEM_ID}`)
					?.querySelector('input')
					?.focus()
		});
	};
}
