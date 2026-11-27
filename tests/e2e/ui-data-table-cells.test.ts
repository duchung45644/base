import { expect, test, type Page } from '@playwright/test';
import { FLAT_TABLE_URL } from './catalogUrls.ts';

// Inline cell editing (WAI-ARIA grid editing): Enter / F2 / double-click edit, Enter commits,
// Esc cancels, Tab moves on, blur commits; a refused save restores and reports; canEdit blocks.
const grid = (page: Page) => page.getByRole('grid', { name: 'Work items' });
const row = (page: Page, title: string) =>
	grid(page)
		.getByRole('row')
		.filter({ has: page.getByText(title, { exact: true }) });
const cell = (page: Page, title: string, columnId: string) =>
	row(page, title).locator(`[data-column-id="${columnId}"]`);
const editor = (page: Page, name: string) => grid(page).getByRole('textbox', { name });

test.beforeEach(async ({ page }) => {
	await page.goto(FLAT_TABLE_URL);
	await expect(row(page, 'Work item 0001')).toBeVisible();
});

test('double-click edits; Enter saves with a pending state', async ({ page }) => {
	await cell(page, 'Work item 0002', 'title').dblclick();
	await editor(page, 'Title').fill('Renamed item');
	await page.keyboard.press('Enter');
	const pending = grid(page).locator('[aria-busy="true"]');
	await expect(pending).toHaveText('Renamed item');
	await expect(page.getByTestId('table-last-edit')).toHaveText(
		'Work item 0002 · title = Renamed item'
	);
	await expect(pending).toHaveCount(0);
	await expect(row(page, 'Renamed item')).toBeVisible();
	// Focus is back on the grid, on the same cell.
	await expect(grid(page)).toBeFocused();
	await expect(cell(page, 'Renamed item', 'title')).toHaveAttribute('data-active-cell', 'true');
});

test('Esc cancels; blur commits', async ({ page }) => {
	await cell(page, 'Work item 0002', 'title').dblclick();
	await editor(page, 'Title').fill('Not kept');
	await page.keyboard.press('Escape');
	await expect(editor(page, 'Title')).toHaveCount(0);
	await expect(row(page, 'Work item 0002')).toBeVisible();

	await cell(page, 'Work item 0003', 'estimate').dblclick();
	await grid(page).getByRole('spinbutton', { name: 'Hours' }).fill('9');
	await page.getByRole('heading', { level: 2, name: 'Data table', exact: true }).click();
	await expect(page.getByTestId('table-last-edit')).toHaveText('Work item 0003 · estimate = 9');
});

test('keyboard: arrows reach a cell, Enter edits, Tab saves and edits the next cell', async ({
	page
}) => {
	// Assignee cannot be edited: the click focuses the whole row; ArrowRight enters its cells.
	await cell(page, 'Work item 0002', 'assignee').click();
	await page.keyboard.press('ArrowRight');
	await page.keyboard.press('ArrowRight');
	await expect(cell(page, 'Work item 0002', 'status')).toHaveAttribute('data-active-cell', 'true');
	await page.keyboard.press('ArrowLeft');
	await expect(cell(page, 'Work item 0002', 'title')).toHaveAttribute('data-active-cell', 'true');
	await page.keyboard.press('Enter');
	await editor(page, 'Title').fill('Tabbed');
	await page.keyboard.press('Tab');
	const status = grid(page).getByRole('combobox', { name: 'Status' });
	await expect(status).toBeFocused();
	await status.selectOption('blocked');
	await expect(page.getByTestId('table-last-edit')).toHaveText('Tabbed · status = blocked');
	await expect(row(page, 'Tabbed')).toContainText('blocked');

	await cell(page, 'Tabbed', 'due').click();
	await page.keyboard.press('F2');
	await expect(grid(page).locator('input[type="date"]')).toBeFocused();
	await page.keyboard.press('Escape');
});

test('a refused save restores the old value and says why', async ({ page }) => {
	await cell(page, 'Work item 0004', 'title').dblclick();
	await editor(page, 'Title').fill('fail');
	await page.keyboard.press('Enter');
	const toasts = page.getByRole('region', { name: /Notifications/ });
	await expect(toasts.getByText('Could not save the change')).toBeVisible();
	await expect(toasts.getByText('The server refused the title "fail"')).toBeVisible();
	await expect(cell(page, 'Work item 0004', 'title')).toHaveAttribute('aria-invalid', 'true');
	await expect(row(page, 'fail')).toHaveCount(0);
});

test('canEdit false: no editor, and the click opens the row', async ({ page }) => {
	const title = cell(page, 'Work item 0010', 'title');
	await title.dblclick();
	await expect(editor(page, 'Title')).toHaveCount(0);
	await expect(page.getByTestId('table-opened')).toHaveText('Work item 0010');
	await page.keyboard.press('F2');
	await expect(editor(page, 'Title')).toHaveCount(0);
});
