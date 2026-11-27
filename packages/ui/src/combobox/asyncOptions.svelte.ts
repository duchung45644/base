import type { ComboboxOption, SearchOptions } from './combobox.types.ts';

const DEBOUNCE_MS = 250;

/**
 * Options from the caller's search function: waits until typing pauses, aborts the request a
 * newer query replaces and drops its late answer, so the list never shows an older query's
 * results. Holds no cache: caching belongs to the caller's query layer (TanStack Query).
 */
export class AsyncOptions {
	options = $state<ComboboxOption[]>([]);
	isLoading = $state(false);
	hasFailed = $state(false);

	#search: SearchOptions;
	#debounceMs: number;
	#timer: ReturnType<typeof setTimeout> | undefined;
	#controller: AbortController | undefined;

	constructor(search: SearchOptions, debounceMs = DEBOUNCE_MS) {
		this.#search = search;
		this.#debounceMs = debounceMs;
	}

	/** Runs the search for this query after the pause (at once with `immediate`). */
	setQuery(query: string, immediate = false): void {
		clearTimeout(this.#timer);
		this.#controller?.abort();
		this.isLoading = true;
		this.hasFailed = false;
		if (immediate) void this.#run(query);
		else this.#timer = setTimeout(() => void this.#run(query), this.#debounceMs);
	}

	async #run(query: string): Promise<void> {
		const controller = new AbortController();
		this.#controller = controller;
		try {
			const options = await this.#search(query, controller.signal);
			if (controller.signal.aborted) return;
			this.options = options;
		} catch {
			if (controller.signal.aborted) return;
			this.options = [];
			this.hasFailed = true;
		}
		this.isLoading = false;
	}

	dispose(): void {
		clearTimeout(this.#timer);
		this.#controller?.abort();
	}
}
