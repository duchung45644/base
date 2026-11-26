import { expect, test, type Locator, type Page } from '@playwright/test';

const grid = (page: Page) => page.getByRole('grid', { name: 'Work items' });
const bodyRows = (page: Page) =>
	grid(page)
		.getByRole('row')
		.filter({ has: page.getByRole('gridcell') });
const rowNamed = (page: Page, title: string) => bodyRows(page).filter({ hasText: title });

async function boxOf(locator: Locator) {
	const box = await locator.boundingBox();
	if (!box) throw new Error('element has no box: not visible');
	return box;
}

test.beforeEach(async ({ page }) => {
	await page.goto('/dev/ui');
	await expect(rowNamed(page, 'Work item 0001')).toBeVisible();
});

test('2,000 rows render only what is on screen', async ({ page }) => {
	expect(await bodyRows(page).count()).toBeLessThan(60);
	await expect(grid(page)).toHaveAttribute('aria-rowcount', '2000');
	await grid(page).evaluate((el) => (el.scrollTop = el.scrollHeight));
	await expect(rowNamed(page, 'Work item 2000')).toBeVisible();
});

test('a header click sorts; a second click reverses', async ({ page }) => {
	const hours = grid(page).getByRole('columnheader', { name: 'Hours' });
	await hours.getByRole('button').click();
	await expect(page.getByTestId('table-sorting')).toHaveText('estimate↑');
	await expect(hours).toHaveAttribute('aria-sort', 'ascending');
	await hours.getByRole('button').click();
	await expect(page.getByTestId('table-sorting')).toHaveText('estimate↓');
	await expect(bodyRows(page).first()).toContainText('16');
});

test('checkboxes select; Shift-click selects a range; the bar acts on the selection', async ({
	page
}) => {
	await rowNamed(page, 'Work item 0002').getByRole('checkbox').click();
	await rowNamed(page, 'Work item 0005')
		.getByRole('checkbox')
		.click({ modifiers: ['Shift'] });
	const bar = page.getByRole('toolbar');
	await expect(bar).toContainText('4 selected');

	await bar.getByRole('button', { name: 'Mark done' }).click();
	await expect(bar).toBeHidden();
	await expect(rowNamed(page, 'Work item 0003')).toContainText('done');
});

test('keyboard: arrows move, Space selects, Enter opens, Esc clears', async ({ page }) => {
	await grid(page).focus();
	await page.keyboard.press('ArrowDown');
	await page.keyboard.press('ArrowDown');
	await expect(rowNamed(page, 'Work item 0003')).toHaveAttribute('data-active', 'true');

	await page.keyboard.press('Space');
	await expect(page.getByRole('toolbar')).toContainText('1 selected');
	await page.keyboard.press('Shift+ArrowDown');
	await expect(page.getByRole('toolbar')).toContainText('2 selected');

	await page.keyboard.press('Enter');
	await expect(page.getByTestId('table-opened')).toHaveText('Work item 0004');

	await page.keyboard.press('Escape');
	await expect(page.getByRole('toolbar')).toBeHidden();
});

test('a row click opens it; the checkbox does not', async ({ page }) => {
	await rowNamed(page, 'Work item 0007').getByRole('checkbox').click();
	await expect(page.getByTestId('table-opened')).toHaveText('—');
	await rowNamed(page, 'Work item 0007').getByText('Work item 0007').click();
	await expect(page.getByTestId('table-opened')).toHaveText('Work item 0007');
});

test('the row menu asks before deleting', async ({ page }) => {
	const row = rowNamed(page, 'Work item 0001');
	await row.getByRole('button', { name: 'Row actions' }).click();
	await page.getByRole('menuitem', { name: 'Delete' }).click();
	const ask = page.getByRole('alertdialog');
	await expect(ask).toContainText('Delete this item?');
	await ask.getByRole('button', { name: 'Cancel' }).click();
	await expect(row).toBeVisible();

	await row.getByRole('button', { name: 'Row actions' }).click();
	await page.getByRole('menuitem', { name: 'Delete' }).click();
	await ask.getByRole('button', { name: 'Delete' }).click();
	await expect(rowNamed(page, 'Work item 0001')).toHaveCount(0);
});

test('the column picker hides and shows a column', async ({ page }) => {
	const assignee = grid(page).getByRole('columnheader', { name: 'Assignee' });
	await expect(assignee).toBeVisible();
	await grid(page).getByRole('button', { name: 'Columns' }).click();
	await page.getByRole('menuitemcheckbox', { name: 'Assignee' }).click();
	await expect(assignee).toBeHidden();
	await page.getByRole('menuitemcheckbox', { name: 'Assignee' }).click();
	await expect(assignee).toBeVisible();
});

test('a dragged column edge resizes the column', async ({ page }) => {
	const header = grid(page).getByRole('columnheader', { name: 'Assignee' });
	const before = (await boxOf(header)).width;
	const handle = header.locator('[role=presentation]');
	const box = await boxOf(handle);
	await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
	await page.mouse.down();
	await page.mouse.move(box.x + 80, box.y + box.height / 2, { steps: 5 });
	await page.mouse.up();
	expect((await boxOf(header)).width).toBeGreaterThan(before + 50);
});
