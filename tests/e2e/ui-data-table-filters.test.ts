import { expect, test, type Page } from '@playwright/test';
import { FLAT_TABLE_URL, TREE_TABLE_URL } from './catalogUrls.ts';

// Header filters: values with faceted counts, text, ranges, the no-match state, and filters
// together with groups and tree rows.
const grid = (page: Page) => page.getByRole('grid', { name: 'Work items' });
const treeGrid = (page: Page) => page.getByRole('treegrid', { name: 'Grouped items' });
const openFilter = async (page: Page, name: string, table = grid(page)) => {
	await table.getByRole('button', { name: `Filter ${name}` }).click();
	return page.getByRole('dialog', { name: `Filter ${name}` });
};
const facetCount = (page: Page, key: string) =>
	page.locator(`[data-facet="${key}"] [data-facet-count]`);
const filterBar = (page: Page) => page.locator('[data-filter-bar]').first();

test.beforeEach(async ({ page }) => {
	await page.goto(FLAT_TABLE_URL);
	await expect(grid(page).getByText('Work item 0001')).toBeVisible();
});

test('values filter: counts, search, select all / none, faceted by the other filters', async ({
	page
}) => {
	let panel = await openFilter(page, 'Status');
	await expect(facetCount(page, 'todo')).toHaveText('667');
	await expect(facetCount(page, 'done')).toHaveText('666');
	await panel.getByRole('checkbox', { name: 'todo' }).click();
	await expect(grid(page)).toHaveAttribute('aria-rowcount', '668');
	await expect(filterBar(page)).toContainText('667 of 2000 rows');
	await expect(grid(page).getByRole('button', { name: 'Filter Status' })).toHaveAttribute(
		'data-active',
		'true'
	);

	await panel.getByRole('textbox', { name: 'Search' }).fill('don');
	await expect(panel.getByRole('checkbox')).toHaveCount(1);
	await panel.getByRole('button', { name: 'Select all' }).click();
	await expect(page.getByTestId('table-filters')).toContainText('["todo","done"]');
	await panel.getByRole('button', { name: 'Select none' }).click();
	await expect(page.getByTestId('table-filters')).toContainText('["todo"]');
	await page.keyboard.press('Escape');

	// Title "item 000" keeps 0001–0009: the status counts now count only those.
	panel = await openFilter(page, 'Title');
	await panel.getByRole('textbox').fill('item 000');
	await page.keyboard.press('Escape');
	await expect(grid(page)).toHaveAttribute('aria-rowcount', '4');
	panel = await openFilter(page, 'Status');
	await expect(facetCount(page, 'todo')).toHaveText('3');
	await expect(facetCount(page, 'doing')).toHaveText('3');
	await panel.getByRole('button', { name: 'Clear' }).click();
	await expect(grid(page)).toHaveAttribute('aria-rowcount', '10');
});

test('range filters on numbers and dates', async ({ page }) => {
	const hours = await openFilter(page, 'Hours');
	await hours.getByLabel('From').fill('16');
	await hours.getByLabel('To').fill('16');
	await expect(filterBar(page)).toContainText('125 of 2000 rows');
	await page.keyboard.press('Escape');
	await filterBar(page).getByRole('button', { name: 'Clear filters' }).click();

	const created = await openFilter(page, 'Created');
	await created.getByLabel('From').fill('2026-11-01');
	await created.getByLabel('To').fill('2026-11-01');
	await expect(filterBar(page)).toContainText('67 of 2000 rows');
});

test('no match shows a message with a way to clear the filters', async ({ page }) => {
	const panel = await openFilter(page, 'Title');
	await panel.getByRole('textbox').fill('zzz');
	await page.keyboard.press('Escape');
	const empty = grid(page).locator('[data-no-matches]');
	await expect(empty).toContainText('No rows match the filters');
	await empty.getByRole('button', { name: 'Clear filters' }).click();
	await expect(grid(page).getByText('Work item 0001')).toBeVisible();
	await expect(page.getByTestId('table-filters')).toHaveText('[]');
});

test('the menu opens the filter of its column', async ({ page }) => {
	await grid(page).getByRole('button', { name: 'Title: column options' }).click();
	await page.getByRole('menuitem', { name: 'Filter' }).click();
	await expect(page.getByRole('dialog', { name: 'Filter Title' })).toBeVisible();
});

test.describe('with groups and tree rows', () => {
	const treeRow = (page: Page, title: string) =>
		treeGrid(page)
			.getByRole('row')
			.filter({ has: page.getByText(title, { exact: true }) });

	// The flat table's beforeEach ran first; these tests use the tree page.
	test.beforeEach(async ({ page }) => {
		await page.goto(TREE_TABLE_URL);
		await treeGrid(page).scrollIntoViewIfNeeded();
	});

	test('a matching sub-row shows under its parent, which is dimmed as context', async ({
		page
	}) => {
		await treeRow(page, 'Work item 0004').getByRole('button', { name: 'Expand' }).click();
		await expect(treeRow(page, 'Work item 0004.2')).toBeVisible();
		// 0004 has 16 hours, its sub-items 1, 4 and 7.
		const panel = await openFilter(page, 'Hours', treeGrid(page));
		await panel.getByLabel('To').fill('2');
		await page.keyboard.press('Escape');
		await expect(treeRow(page, 'Work item 0004.1')).toBeVisible();
		await expect(treeRow(page, 'Work item 0004')).toHaveAttribute('data-filter-context', 'true');
		await expect(treeRow(page, 'Work item 0004.2')).toHaveCount(0);
		await expect(treeRow(page, 'Work item 0001')).toHaveAttribute('data-filter-context', 'false');
	});

	test('filters apply before grouping: group counts follow', async ({ page }) => {
		const panel = await openFilter(page, 'Status', treeGrid(page));
		await panel.getByRole('checkbox', { name: 'doing' }).click();
		await page.keyboard.press('Escape');
		const todo = treeGrid(page).getByRole('row').filter({ hasText: 'todo' }).first();
		await expect(todo).toContainText('0');
		await expect(treeRow(page, 'Work item 0001')).toHaveCount(0);
		await expect(treeRow(page, 'Work item 0002')).toBeVisible();
	});
});
