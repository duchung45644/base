import { foldText } from '../text/index.ts';

/** The list with `raw` added: trimmed, inner spaces collapsed; unchanged when empty, already
 * there (compared with foldText: case- and accent-insensitive), or the list is at `max`. */
export function addTag(tags: readonly string[], raw: string, max = Infinity): string[] {
	const value = raw.trim().replace(/\s+/g, ' ');
	if (!value || tags.length >= max) return [...tags];
	if (tags.some((tag) => foldText(tag) === foldText(value))) return [...tags];
	return [...tags, value];
}

/** The list without the tag at `index`; other tags keep their order. */
export function removeTag(tags: readonly string[], index: number): string[] {
	return [...tags.slice(0, index), ...tags.slice(index + 1)];
}
