// Loads a catalog page's examples. Imported only through a dynamic import() behind
// import.meta.env.DEV, so no example code reaches the production build.
import type { Component } from 'svelte';
import { buildPageFileName, findCatalogEntry, type CatalogEntry } from './catalog.ts';

const PAGE_MODULES = import.meta.glob<{ default: Component }>('./pages/*/*.svelte');

export interface LoadedCatalogPage {
	entry: CatalogEntry;
	Examples: Component;
}

export async function findCatalogPage(
	group: string,
	id: string
): Promise<LoadedCatalogPage | null> {
	const entry = findCatalogEntry(group, id);
	const load = entry && PAGE_MODULES[`./pages/${entry.group}/${buildPageFileName(entry.id)}`];
	if (!entry || !load) return null;
	return { entry, Examples: (await load()).default };
}
