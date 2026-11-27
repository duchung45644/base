// Keeps a TableLayout in a caller's LayoutStore: loads it once, then saves changes after a
// pause (resizing fires on every pixel). Create it while a component initialises: it uses
// effects, and the pending save is written when that component is destroyed.
import type { DataColumn } from './dataTable.types.ts';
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
	#pending: TableLayout | undefined;
	readonly #store: LayoutStore;

	constructor(options: PersistedLayoutOptions<TRow>) {
		this.#store = options.store;
		this.current = buildDefaultLayout(options.columns());
		const delay = options.debounceMs ?? DEFAULT_DEBOUNCE_MS;
		$effect(() => {
			const snapshot = $state.snapshot(this.current) as TableLayout;
			if (!this.loaded) return;
			clearTimeout(this.#timer);
			// Back to what is stored (a change undone before the save): nothing to write.
			this.#pending = JSON.stringify(snapshot) === this.#lastSaved ? undefined : snapshot;
			if (this.#pending) this.#timer = setTimeout(() => this.#flush(), delay);
		});
		$effect(() => () => this.#flush());
		void options.store
			.load()
			.catch(() => undefined)
			.then((saved) => {
				this.current = mergeLayout(saved, options.columns());
				this.#lastSaved = JSON.stringify(this.current);
				this.loaded = true;
			});
	}

	#flush(): void {
		clearTimeout(this.#timer);
		const layout = this.#pending;
		if (!layout) return;
		this.#pending = undefined;
		this.#lastSaved = JSON.stringify(layout);
		// A failed save only loses a preference; the table keeps working with what is on screen.
		void this.#store.save(layout).catch(() => undefined);
	}
}
