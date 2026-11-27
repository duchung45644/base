// The @eiol/ui catalog: one entry per page under /dev/ui/<group>/<id>. catalog.test.ts fails
// when a folder of packages/ui/src has no entry, so a new component cannot skip its page.

import { CATALOG } from './catalogEntries.ts';
import type { CatalogEntry } from './catalogModel.ts';

export { CATALOG } from './catalogEntries.ts';
export {
	CATALOG_GROUPS,
	GROUP_TITLES,
	type CatalogEntry,
	type CatalogGroup
} from './catalogModel.ts';

/** pages/<PascalCase id>Page.svelte — the file that holds an entry's examples. */
export function buildPageFileName(id: string): string {
	const pascal = id.replace(/(^|-)([a-z])/g, (_match, _separator, letter: string) =>
		letter.toUpperCase()
	);
	return `${pascal}Page.svelte`;
}

export function findCatalogEntry(group: string, id: string): CatalogEntry | undefined {
	return CATALOG.find((item) => item.group === group && item.id === id);
}

/** Case-insensitive match on title, id and description; an empty query matches everything. */
export function filterCatalog(query: string): CatalogEntry[] {
	const needle = query.trim().toLowerCase();
	if (!needle) return [...CATALOG];
	return CATALOG.filter((item) =>
		[item.title, item.id, item.description].some((text) => text.toLowerCase().includes(needle))
	);
}
