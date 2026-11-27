// Which item of a DataTable is active (keyboard focus) and where a Shift range starts.
// Both are kept by item id, not by position: opening, closing or loading rows above them
// shifts every index, and an index would then point at a row the user never chose.
import type { FlatItem } from '../body/flattenRows.ts';
import { findVisibleOwner } from '../tree/treeKeys.ts';

export class GridFocus<TRow> {
	activeId = $state<string | undefined>();
	anchorId = $state<string | undefined>();
	/** The focused cell's column within the active row; undefined = the whole row. */
	activeColumnId = $state<string | undefined>();
	/** Fallback when the active row disappears with no visible owner (e.g. it was deleted). */
	#lastIndex = 0;
	readonly #items: () => FlatItem<TRow>[];
	readonly #parentOf: () => ReadonlyMap<string, string>;

	constructor(items: () => FlatItem<TRow>[], parentOf: () => ReadonlyMap<string, string>) {
		this.#items = items;
		this.#parentOf = parentOf;
	}

	readonly activeIndex: number = $derived.by(() => this.#resolve(this.activeId));
	readonly anchorIndex: number = $derived.by(() =>
		this.anchorId === undefined ? this.activeIndex : this.#resolve(this.anchorId)
	);

	/** Makes `index` active; `anchor` also starts a new Shift range there. */
	set(index: number, anchor: boolean): void {
		const id = this.#items()[index]?.id;
		this.#lastIndex = index;
		this.activeId = id;
		if (anchor) this.anchorId = id;
	}

	/** A click: the row at `index`, and the cell clicked when it is one that can be edited. */
	click(index: number, columnId: string | undefined): void {
		this.set(index, true);
		this.activeColumnId = columnId;
	}

	/** After a collapse, moves the active id onto the owner now shown, so it stays there. */
	follow(): void {
		const id = this.#items()[this.activeIndex]?.id;
		if (this.activeId !== undefined && id !== this.activeId) this.activeId = id;
	}

	#resolve(id: string | undefined): number {
		const items = this.#items();
		const clamped = Math.max(0, Math.min(this.#lastIndex, items.length - 1));
		if (id === undefined) return clamped;
		const index = findVisibleOwner(items, id, this.#parentOf());
		return index >= 0 ? index : clamped;
	}
}
