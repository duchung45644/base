// Open/close state of tree rows and groups, and the lazy load behind opening a row whose
// children are not loaded. The open sets themselves belong to the caller (bindable props);
// only "loading" and "last load failed" live here, since nobody outside the table needs them.

export interface RowExpansionInput<TRow> {
	getRowId: (row: TRow) => string;
	expandedIds: () => string[];
	setExpandedIds: (next: string[]) => void;
	collapsedGroupKeys: () => string[];
	setCollapsedGroupKeys: (next: string[]) => void;
	/** undefined: the row's children are not loaded yet. */
	getChildren: () => ((row: TRow) => TRow[] | undefined) | undefined;
	loadChildren: () => ((row: TRow) => Promise<void>) | undefined;
}

export class RowExpansion<TRow> {
	loadingIds = $state<string[]>([]);
	failedIds = $state<string[]>([]);
	readonly #input: RowExpansionInput<TRow>;

	constructor(input: RowExpansionInput<TRow>) {
		this.#input = input;
	}

	expand(row: TRow): void {
		const input = this.#input;
		const id = input.getRowId(row);
		if (!input.expandedIds().includes(id)) input.setExpandedIds([...input.expandedIds(), id]);
		const load = input.loadChildren();
		const loaded = input.getChildren()?.(row) !== undefined;
		if (loaded || !load || this.loadingIds.includes(id)) return;
		// A failed load closes the row again; opening it again is the retry.
		this.failedIds = this.failedIds.filter((failed) => failed !== id);
		this.loadingIds = [...this.loadingIds, id];
		load(row).then(
			() => this.#finish(id),
			() => {
				this.#finish(id);
				this.failedIds = [...this.failedIds, id];
				this.collapse(id);
			}
		);
	}

	collapse(id: string): void {
		this.#input.setExpandedIds(this.#input.expandedIds().filter((open) => open !== id));
	}

	toggle(row: TRow): void {
		const id = this.#input.getRowId(row);
		if (this.#input.expandedIds().includes(id)) this.collapse(id);
		else this.expand(row);
	}

	toggleGroup(key: string): void {
		const keys = this.#input.collapsedGroupKeys();
		this.#input.setCollapsedGroupKeys(
			keys.includes(key) ? keys.filter((closed) => closed !== key) : [...keys, key]
		);
	}

	#finish(id: string): void {
		this.loadingIds = this.loadingIds.filter((loading) => loading !== id);
	}
}
