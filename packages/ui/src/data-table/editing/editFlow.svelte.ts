// How DataTable moves between cells while editing: open an editor on a row's cell, save and
// step to the next editable cell (Tab / Shift+Tab), give focus back to the grid on cancel.
// Which cell is open and which saves are pending lives in CellEditing.
import type { CellEditing } from './cellEditing.svelte.ts';
import type { FlatItem } from '../body/flattenRows.ts';
import type { GridFocus } from '../keyboard/gridFocus.svelte.ts';

export interface EditFlowInput<TRow> {
	items: () => FlatItem<TRow>[];
	editing: CellEditing<TRow>;
	focus: GridFocus<TRow>;
	/** Visible cell columns, in display order. */
	columnIds: () => string[];
	scrollToIndex: (index: number) => void;
	/** Gives keyboard focus back to the grid. */
	focusGrid: () => void;
}

export class EditFlow<TRow> {
	readonly #input: EditFlowInput<TRow>;

	constructor(input: EditFlowInput<TRow>) {
		this.#input = input;
	}

	start = (index: number, columnId: string): boolean => {
		const item = this.#input.items()[index];
		if (item?.kind !== 'row' || !this.#input.editing.start(item.row, columnId)) return false;
		this.#input.focus.click(index, columnId);
		return true;
	};

	/** Saves, then Tab / Shift+Tab opens the next editable cell; Enter keeps the cell focused. */
	commit = (index: number, columnId: string, value: unknown, move?: 1 | -1 | 0): void => {
		const { items, editing, columnIds, scrollToIndex, focusGrid } = this.#input;
		const item = items()[index];
		if (item?.kind !== 'row') return;
		void editing.commit(item.row, columnId, value);
		if (move === undefined) return;
		const next =
			move === 0 ? undefined : editing.next(items(), columnIds(), { index, columnId }, move);
		if (!next || !this.start(next.index, next.columnId)) return focusGrid();
		scrollToIndex(next.index);
	};

	cancel = (): void => {
		this.#input.editing.cancel();
		this.#input.focusGrid();
	};
}
