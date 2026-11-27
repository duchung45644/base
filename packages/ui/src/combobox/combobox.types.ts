export interface ComboboxOption {
	value: string;
	label: string;
	/** A second, muted line: an email, a project key. Searched too. */
	description?: string;
	disabled?: boolean;
}

/**
 * The caller's search (usually an API call through its feature's api layer). The signal aborts
 * when a newer query replaces this one; a late answer is dropped either way.
 */
export type SearchOptions = (query: string, signal: AbortSignal) => Promise<ComboboxOption[]>;
