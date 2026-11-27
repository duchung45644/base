import { expect, test, type Page } from '@playwright/test';
import { FLAT_TABLE_URL, TREE_TABLE_URL } from './catalogUrls.ts';

// Selection with filters (hidden and context rows never stay selected), header controls owning
// their keys, and a caller's custom cell editor owning its keys.
const grid = (page: Page) => page.getByRole('grid', { name: 'Work items' });
const treeGrid = (page: Page) => page.getByRole('treegrid', { name: 'Grouped items' });
const rowIn = (table: ReturnType<typeof grid>, page: Page, title: string) =>
	table.getByRole('row').filter({ has: page.getByText(title, { exact: true }) });

test.beforeEach(async ({ page }) => {
	await page.goto(FLAT_TABLE_URL);
	await expect(rowIn(grid(page), page, 'Work item 0001')).toBeVisible();
});

test('a filter drops the rows it hides from the selection; the bar acts on the rest', async ({
	page
}) => {
	for (const title of ['Work item 0002', 'Work item 0003', 'Work item 0011']) {
		await rowIn(grid(page), page, title).getByRole('checkbox').click();
	}
	const bar = page.getByRole('toolbar');
	await expect(bar).toContainText('3 selected');

	// "item 000" keeps 0001–0009: 0011 is hidden, so it leaves the selection.
	await grid(page).getByRole('button', { name: 'Filter Title' }).click();
	await page.getByRole('dialog', { name: 'Filter Title' }).getByRole('textbox').fill('item 000');
	await page.keyboard.press('Escape');
	await expect(bar).toContainText('2 selected');

	await bar.getByRole('button', { name: 'Mark done' }).click();
	await grid(page).getByRole('button', { name: 'Filter Title' }).click();
	await page.getByRole('dialog', { name: 'Filter Title' }).getByRole('textbox').fill('');
	await page.keyboard.press('Escape');
	await expect(rowIn(grid(page), page, 'Work item 0011')).not.toContainText('done');
	await expect(rowIn(grid(page), page, 'Work item 0002')).toContainText('done');
});

test('select-all skips dimmed context rows', async ({ page }) => {
	await page.goto(TREE_TABLE_URL);
	const tree = treeGrid(page);
	await tree.scrollIntoViewIfNeeded();
	await rowIn(tree, page, 'Work item 0004').getByRole('button', { name: 'Expand' }).click();
	await expect(rowIn(tree, page, 'Work item 0004.2')).toBeVisible();
	await tree.getByRole('button', { name: 'Filter Hours' }).click();
	await page.getByRole('dialog', { name: 'Filter Hours' }).getByLabel('To').fill('2');
	await page.keyboard.press('Escape');
	const parent = rowIn(tree, page, 'Work item 0004');
	await expect(parent).toHaveAttribute('data-filter-context', 'true');

	await tree.getByRole('columnheader').getByRole('checkbox').first().click();
	await expect(rowIn(tree, page, 'Work item 0004.1').getByRole('checkbox')).toBeChecked();
	await expect(parent.getByRole('checkbox')).not.toBeChecked();
});

test('Enter on a header control works it; the grid does not open the active row', async ({
	page
}) => {
	await grid(page).focus();
	await page.keyboard.press('ArrowDown');
	await grid(page).getByRole('button', { name: 'Filter Status' }).focus();
	await page.keyboard.press('Enter');
	await expect(page.getByRole('dialog', { name: 'Filter Status' })).toBeVisible();
	await page.keyboard.press('Escape');

	await grid(page).getByRole('button', { name: 'Hours', exact: true }).focus();
	await page.keyboard.press('Enter');
	await expect(page.getByTestId('table-sorting')).toHaveText('estimate↑');
	await expect(page.getByTestId('table-opened')).toHaveText('—');
});

test('a custom editor gets its own keys: Space types, arrows stay in the input', async ({
	page
}) => {
	await page.goto(TREE_TABLE_URL);
	const tree = treeGrid(page);
	await tree.scrollIntoViewIfNeeded();
	await rowIn(tree, page, 'Work item 0001').locator('[data-column-id="assignee"]').dblclick();
	const input = tree.getByRole('textbox', { name: 'Assignee name' });
	await input.fill('');
	await input.pressSequentially('Ann Lee');
	await page.keyboard.press('ArrowLeft');
	await page.keyboard.press('ArrowDown');
	await page.keyboard.press('Enter');
	await expect(page.getByTestId('tree-last-edit')).toHaveText(
		'Work item 0001 · assignee = Ann Lee'
	);
	await expect(page.getByTestId('tree-selected')).toHaveText('0');
});
