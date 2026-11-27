// Keeps a TableLayout in a caller's LayoutStore: loads it for the store's current key, then
// saves changes after a pause (resizing fires on every pixel). A pending save always goes to
// the key the layout was read from; when the key changes (another user or workspace), that
// save is written first and the new key's layout is loaded. Create it while a component initialises: it uses
// effects, and the pending save is written when that component is destroyed.
import { untrack } from 'svelte';
import type { DataColumn } from '../dataTable.types.ts';
import {
	buildDefaultLayout,
	mergeLayout,
	type LayoutStore,
	type TableLayout
} from './tableLayout.ts';

const DEFAULT_DEBOUNCE_MS = 400;

export interface PersistedLayoutOptions<TRow> {
	store: LayoutStore;
	columns: () => DataColumn<TRow>[];
	debounceMs?: number;
}

export class PersistedLayout<TRow> {
	/** Bind the table's columnOrder, columnSizes, hiddenColumnIds and pinnedColumnIds here. */
	current = $state<TableLayout>({} as TableLayout);
	/** false until the saved layout is read: render the table after, so it never jumps. */
	loaded = $state(false);
	#lastSaved = '';
	#timer: ReturnType<typeof setTimeout> | undefined;
	#pending: { key: string; layout: TableLayout } | undefined;
	/** The key the layout on screen was read from; null = nobody, nothing is saved. */
	#key: string | null = null;
	#ticket = 0;
	readonly #store: LayoutStore;
	readonly #columns: () => DataColumn<TRow>[];

	constructor(options: PersistedLayoutOptions<TRow>) {
		this.#store = options.store;
		this.#columns = options.columns;
		this.current = buildDefaultLayout(options.columns());
		const delay = options.debounceMs ?? DEFAULT_DEBOUNCE_MS;
		$effect(() => {
			const snapshot = $state.snapshot(this.current) as TableLayout;
			if (!this.loaded || this.#key === null) return;
			clearTimeout(this.#timer);
			// Back to what is stored (a change undone before the save): nothing to write.
			this.#pending =
				JSON.stringify(snapshot) === this.#lastSaved
					? undefined
					: { key: this.#key, layout: snapshot };
			if (this.#pending) this.#timer = setTimeout(() => this.#flush(), delay);
		});
		$effect(() => {
			const key = this.#store.key();
			untrack(() => this.#switchTo(key));
		});
		$effect(() => () => this.#flush());
	}

	#switchTo(key: string | null): void {
		this.#flush();
		this.#key = key;
		this.loaded = false;
		const ticket = ++this.#ticket;
		const read = key === null ? Promise.resolve(undefined) : this.#store.load(key);
		void read
			.catch(() => undefined)
			.then((saved) => {
				// A later switch won: this answer belongs to a key no longer on screen.
				if (ticket !== this.#ticket) return;
				this.current = mergeLayout(saved, this.#columns());
				this.#lastSaved = JSON.stringify(this.current);
				this.loaded = true;
			});
	}

	#flush(): void {
		clearTimeout(this.#timer);
		const pending = this.#pending;
		if (!pending) return;
		this.#pending = undefined;
		this.#lastSaved = JSON.stringify(pending.layout);
		// A failed save only loses a preference; the table keeps working with what is on screen.
		void this.#store.save(pending.key, pending.layout).catch(() => undefined);
	}
}
