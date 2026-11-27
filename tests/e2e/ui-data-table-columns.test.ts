import { expect, test, type Page } from '@playwright/test';
import { FLAT_TABLE_URL } from './catalogUrls.ts';

// Column header menu, reordering by drag, and the "+" that shows a hidden column.
const grid = (page: Page) => page.getByRole('grid', { name: 'Work items' });
const header = (page: Page, id: string) =>
	grid(page).locator(`[role="columnheader"][data-column-id="${id}"]`);
const headerIds = (page: Page) =>
	grid(page)
		.locator('[role="columnheader"][data-column-id]')
		.evaluateAll((cells) => cells.map((cell) => cell.getAttribute('data-column-id')));
const openMenu = async (page: Page, name: string) => {
	await grid(page)
		.getByRole('button', { name: `${name}: column options` })
		.click();
};

test.beforeEach(async ({ page }) => {
	await page.goto(FLAT_TABLE_URL);
	await expect(grid(page).getByText('Work item 0001')).toBeVisible();
});

test('the menu sorts and clears the sort', async ({ page }) => {
	await openMenu(page, 'Hours');
	await page.getByRole('menuitem', { name: 'Sort descending' }).click();
	await expect(page.getByTestId('table-sorting')).toHaveText('estimate↓');
	await openMenu(page, 'Hours');
	await page.getByRole('menuitem', { name: 'Clear sort' }).click();
	await expect(page.getByTestId('table-sorting')).toHaveText('—');
});

test('the menu moves a column, pins it and hides it', async ({ page }) => {
	await openMenu(page, 'Assignee');
	await page.getByRole('menuitem', { name: 'Move left' }).click();
	expect(await headerIds(page)).toEqual([
		'title',
		'assignee',
		'status',
		'due',
		'created',
		'estimate'
	]);
	await expect(page.getByTestId('table-order')).toHaveText(
		'title, assignee, status, due, created, estimate'
	);
	// The first movable column cannot go further left (the pinned title stays first).
	await openMenu(page, 'Assignee');
	await expect(page.getByRole('menuitem', { name: 'Move left' })).toBeDisabled();
	await page.keyboard.press('Escape');

	await openMenu(page, 'Hours');
	await page.getByRole('menuitem', { name: 'Pin to the left' }).click();
	expect((await headerIds(page)).slice(0, 2)).toEqual(['title', 'estimate']);
	await openMenu(page, 'Hours');
	await page.getByRole('menuitem', { name: 'Unpin' }).click();

	await openMenu(page, 'Assignee');
	await page.getByRole('menuitem', { name: 'Hide column' }).click();
	await expect(header(page, 'assignee')).toHaveCount(0);
});

test('the "+" on a header border shows a hidden column right there', async ({ page }) => {
	await expect(header(page, 'due').locator('[data-insert-column]')).toHaveCount(0);
	await openMenu(page, 'Assignee');
	await page.getByRole('menuitem', { name: 'Hide column' }).click();

	await header(page, 'due').hover();
	await header(page, 'due').getByRole('button', { name: 'Insert column' }).click();
	await page.getByRole('menuitem', { name: 'Assignee' }).click();
	expect(await headerIds(page)).toEqual([
		'title',
		'status',
		'due',
		'assignee',
		'created',
		'estimate'
	]);
});

async function dragHeader(page: Page, from: string, to: string, cancel = false) {
	// Read the headers where they rest: after a reorder they glide for a moment, and a manual
	// mouse path (unlike click()) does not wait for elements to be stable.
	await expect
		.poll(() =>
			page.evaluate(() => document.getAnimations().filter((a) => a.id === 'dt-glide').length)
		)
		.toBe(0);
	const source = await header(page, from).boundingBox();
	const target = await header(page, to).boundingBox();
	if (!source || !target) throw new Error('header not visible');
	await page.mouse.move(source.x + 20, source.y + source.height / 2);
	await page.mouse.down();
	await page.mouse.move(source.x + 40, source.y + source.height / 2, { steps: 3 });
	await page.mouse.move(target.x + 10, target.y + target.height / 2, { steps: 8 });
	await expect(grid(page).locator('[data-column-drop-line]')).toBeVisible();
	if (cancel) await page.keyboard.press('Escape');
	await page.mouse.up();
}

test('dragging a header reorders; Esc cancels and the press does not sort', async ({ page }) => {
	await dragHeader(page, 'estimate', 'status');
	expect(await headerIds(page)).toEqual([
		'title',
		'estimate',
		'status',
		'assignee',
		'due',
		'created'
	]);
	await expect(page.getByTestId('table-sorting')).toHaveText('—');

	await dragHeader(page, 'due', 'estimate', true);
	await expect(grid(page).locator('[data-column-drop-line]')).toHaveCount(0);
	expect(await headerIds(page)).toEqual([
		'title',
		'estimate',
		'status',
		'assignee',
		'due',
		'created'
	]);
	await expect(page.getByTestId('table-sorting')).toHaveText('—');
});

test('a pinned column does not drag', async ({ page }) => {
	const title = await header(page, 'title').boundingBox();
	const status = await header(page, 'status').boundingBox();
	if (!title || !status) throw new Error('header not visible');
	await page.mouse.move(title.x + 20, title.y + 10);
	await page.mouse.down();
	await page.mouse.move(status.x + status.width - 5, status.y + 10, { steps: 8 });
	await expect(grid(page).locator('[data-column-drop-line]')).toHaveCount(0);
	await page.mouse.up();
	expect((await headerIds(page))[0]).toBe('title');
});
