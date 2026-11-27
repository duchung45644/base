import { expect, test, type Page } from '@playwright/test';
import { FLAT_TABLE_URL } from './catalogUrls.ts';

// The saved column layout: kept through a reload (the workbench remounts the table, which
// reads the layout back from the store) and reset from the column picker.
const grid = (page: Page) => page.getByRole('grid', { name: 'Work items' });
const header = (page: Page, id: string) =>
	grid(page).locator(`[role="columnheader"][data-column-id="${id}"]`);
const headerIds = (page: Page) =>
	grid(page)
		.locator('[role="columnheader"][data-column-id]')
		.evaluateAll((cells) => cells.map((cell) => cell.getAttribute('data-column-id')));
const menuAction = async (page: Page, column: string, action: string) => {
	await grid(page)
		.getByRole('button', { name: `${column}: column options` })
		.click();
	await page.getByRole('menuitem', { name: action }).click();
};

test.beforeEach(async ({ page }) => {
	await page.goto(FLAT_TABLE_URL);
	await expect(grid(page).getByText('Work item 0001')).toBeVisible();
});

test('the layout comes back after a reload', async ({ page }) => {
	await menuAction(page, 'Assignee', 'Move left');
	await menuAction(page, 'Hours', 'Hide column');
	await menuAction(page, 'Due', 'Pin to the left');
	const before = ['title', 'due', 'assignee', 'status', 'created'];
	await expect.poll(() => headerIds(page)).toEqual(before);

	await page.getByRole('button', { name: 'Simulate reload' }).click();
	await expect(grid(page).getByText('Work item 0001')).toBeVisible();
	await expect.poll(() => headerIds(page)).toEqual(before);
	await expect(header(page, 'estimate')).toHaveCount(0);
});

test('Reset layout goes back to the declared columns', async ({ page }) => {
	await menuAction(page, 'Assignee', 'Move left');
	await menuAction(page, 'Hours', 'Hide column');
	await grid(page).getByRole('button', { name: 'Columns' }).click();
	await page.getByRole('menuitem', { name: 'Reset layout' }).click();
	await expect
		.poll(() => headerIds(page))
		.toEqual(['title', 'status', 'assignee', 'due', 'created', 'estimate']);
	await expect(page.getByTestId('table-order')).toHaveText('—');

	// The reset is saved too.
	await page.getByRole('button', { name: 'Simulate reload' }).click();
	await expect(grid(page).getByText('Work item 0001')).toBeVisible();
	await expect(header(page, 'estimate')).toBeVisible();
});
