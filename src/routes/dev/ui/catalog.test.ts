import { existsSync, readdirSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { buildPageFileName, CATALOG, CATALOG_GROUPS, filterCatalog } from './catalog.ts';

const UI_SOURCE = new URL('../../../../packages/ui/src/', import.meta.url);
const PAGES = new URL('./pages/', import.meta.url);
// Helpers with nothing to look at; theme and text have foundations pages of their own.
const NOT_COMPONENTS = new Set(['cn', 'vendor']);

const componentFolders = readdirSync(UI_SOURCE, { withFileTypes: true })
	.filter((item) => item.isDirectory() && !NOT_COMPONENTS.has(item.name))
	.filter((item) => existsSync(new URL(`${item.name}/index.ts`, UI_SOURCE)))
	.map((item) => item.name);

describe('the @eiol/ui catalog', () => {
	it.each(componentFolders)('has a page for packages/ui/src/%s', (folder) => {
		expect(CATALOG.map((item) => item.component)).toContain(folder);
	});

	it.each(CATALOG.map((item) => [item.id, item]))('%s has its page file', (_, item) => {
		expect(existsSync(new URL(`${item.group}/${buildPageFileName(item.id)}`, PAGES))).toBe(true);
		expect(CATALOG_GROUPS).toContain(item.group);
	});

	it('uses each id once', () => {
		const ids = CATALOG.map((item) => item.id);
		expect(new Set(ids).size).toBe(ids.length);
	});

	it('every component entry points at a real folder', () => {
		for (const item of CATALOG.filter((entry) => entry.component)) {
			expect(existsSync(new URL(`${item.component}/index.ts`, UI_SOURCE))).toBe(true);
		}
	});

	it('builds page file names in PascalCase', () => {
		expect(buildPageFileName('data-table-tree')).toBe('DataTableTreePage.svelte');
	});

	it('filters by title, id and description, ignoring case', () => {
		expect(filterCatalog('TOAST').map((item) => item.id)).toEqual(['sonner']);
		expect(filterCatalog('  ')).toHaveLength(CATALOG.length);
		expect(filterCatalog('zzz-no-match')).toEqual([]);
	});
});
