import { foldText } from '../text/index.ts';
import type { ComboboxOption } from './combobox.types.ts';

/** Local search: label or description contains the query, any case, with or without accents. */
export function filterOptions(options: readonly ComboboxOption[], query: string): ComboboxOption[] {
	const needle = foldText(query.trim());
	if (!needle) return [...options];
	return options.filter((option) =>
		[option.label, option.description ?? ''].some((text) => foldText(text).includes(needle))
	);
}
