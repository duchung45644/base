// DataTable drag to move and inline add, on the workbench's grouped tree table.
import { expect, test, type Locator, type Page } from '@playwright/test';
import { TREE_TABLE_URL } from './catalogUrls.ts';

const treeGrid = (page: Page) => page.getByRole('treegrid', { name: 'Grouped items' });
const treeRow = (page: Page, title: string) =>
	treeGrid(page)
		.getByRole('row')
		.filter({ has: page.getByText(title, { exact: true }) });
const groupRow = (page: Page, key: string) =>
	treeGrid(page).locator('[data-group-row]').filter({ hasText: key });
const lastMove = (page: Page) => page.getByTestId('tree-last-move');
const input = (page: Page) =>
	treeGrid(page).getByRole('textbox', { name: 'Type a name, then Enter' });

async function boxOf(locator: Locator) {
	const box = await locator.boundingBox();
	if (!box) throw new Error('element has no box: not visible');
	return box;
}

/** Presses a row's handle and moves to `fraction` of the target row's height; leaves it held. */
async function dragOver(page: Page, from: Locator, to: Locator, fraction: number) {
	await from.hover();
	const handle = await boxOf(from.getByRole('button', { name: 'Drag to move' }));
	await page.mouse.move(handle.x + handle.width / 2, handle.y + handle.height / 2);
	await page.mouse.down();
	const target = await boxOf(to);
	await page.mouse.move(target.x + 200, target.y + target.height * fraction, { steps: 8 });
}

async function drag(page: Page, from: Locator, to: Locator, fraction: number) {
	await dragOver(page, from, to, fraction);
	await page.mouse.up();
}

/** Hovers the border under `row` until its "+" shows, and clicks it. */
async function addBelow(page: Page, row: Locator) {
	const box = await boxOf(row);
	await page.mouse.move(box.x + 300, box.y + box.height - 1);
	await treeGrid(page).locator('[data-gap-add]').click();
}

test.beforeEach(async ({ page }) => {
	await page.goto(TREE_TABLE_URL);
	await treeGrid(page).scrollIntoViewIfNeeded();
	await expect(treeRow(page, 'Work item 0001')).toBeVisible();
});

test('dragging a row onto the top of another puts it before that row', async ({ page }) => {
	await drag(page, treeRow(page, 'Work item 0007'), treeRow(page, 'Work item 0001'), 0.1);
	await expect(lastMove(page)).toHaveText(
		'item-7 → {"parentId":null,"groupKey":"todo","beforeId":"item-1"}'
	);
	await expect(treeRow(page, 'Work item 0007')).toHaveAttribute('aria-rowindex', '3');
	await expect(treeRow(page, 'Work item 0001')).toHaveAttribute('aria-rowindex', '4');
});

test('dropping on the middle of a row makes the dragged row its child', async ({ page }) => {
	await dragOver(page, treeRow(page, 'Work item 0007'), treeRow(page, 'Work item 0001'), 0.5);
	await expect(treeRow(page, 'Work item 0001')).toHaveAttribute('data-drop-into', 'true');
	await page.mouse.up();
	await expect(lastMove(page)).toHaveText('item-7 → {"parentId":"item-1","groupKey":"todo"}');
	await expect(treeRow(page, 'Work item 0007')).toHaveAttribute('aria-level', '3');
});

test('dragging a checked row moves every checked row, here into another group', async ({
	page
}) => {
	const todo = groupRow(page, 'todo');
	await todo.click();
	await treeRow(page, 'Work item 0005').getByRole('checkbox').click();
	await treeRow(page, 'Work item 0008').getByRole('checkbox').click();
	// Under the folded group's header: the end of that group.
	await drag(page, treeRow(page, 'Work item 0008'), todo, 0.9);
	await expect(lastMove(page)).toHaveText('item-5,item-8 → {"parentId":null,"groupKey":"todo"}');
	await expect(todo.getByTestId('group-count')).toHaveText('22');
});

test('dragging near the bottom edge scrolls, so a row reaches a group out of sight', async ({
	page
}) => {
	const grid = await boxOf(treeGrid(page));
	await dragOver(page, treeRow(page, 'Work item 0001'), treeRow(page, 'Work item 0004'), 0.5);
	await page.mouse.move(grid.x + 200, grid.y + grid.height - 10, { steps: 4 });
	// Stop scrolling as soon as the first "doing" row is well inside the table.
	await page.waitForFunction(
		(bottom) =>
			[...document.querySelectorAll('[aria-label="Grouped items"] [role=row]')].some(
				(row) =>
					row.textContent?.includes('Work item 0002') &&
					row.getBoundingClientRect().bottom < bottom - 80
			),
		grid.y + grid.height,
		{ polling: 'raf' }
	);
	await page.mouse.move(grid.x + 200, grid.y + grid.height / 2, { steps: 2 });
	const target = await boxOf(treeRow(page, 'Work item 0002'));
	await page.mouse.move(target.x + 200, target.y + target.height * 0.1, { steps: 4 });
	await page.mouse.up();
	await expect(lastMove(page)).toHaveText(
		'item-1 → {"parentId":null,"groupKey":"doing","beforeId":"item-2"}'
	);
	await expect(treeRow(page, 'Work item 0001')).toContainText('doing');
});

test('Esc cancels a drag: nothing moves', async ({ page }) => {
	await dragOver(page, treeRow(page, 'Work item 0007'), treeRow(page, 'Work item 0001'), 0.1);
	await expect(treeGrid(page).locator('[data-drop-line]')).toBeVisible();
	await page.keyboard.press('Escape');
	await expect(treeGrid(page).locator('[data-drop-line]')).toHaveCount(0);
	await page.mouse.up();
	await expect(lastMove(page)).toHaveText('—');
});

test('Alt+ArrowUp moves the active row above its previous sibling', async ({ page }) => {
	await treeRow(page, 'Work item 0004').getByText('Work item 0004', { exact: true }).click();
	await page.keyboard.press('Alt+ArrowUp');
	await expect(lastMove(page)).toHaveText(
		'item-4 → {"parentId":null,"groupKey":"todo","beforeId":"item-1"}'
	);
	await expect(treeRow(page, 'Work item 0004')).toHaveAttribute('aria-rowindex', '3');
	await expect(treeRow(page, 'Work item 0004')).toHaveAttribute('data-active', 'true');
});

test('the "+" between two rows adds a row there and stays open for the next', async ({ page }) => {
	await addBelow(page, treeRow(page, 'Work item 0001'));
	await input(page).fill('Fresh row');
	await page.keyboard.press('Enter');
	await expect(treeRow(page, 'Fresh row')).toHaveAttribute('aria-rowindex', '4');
	await expect(input(page)).toBeFocused();
	await expect(input(page)).toHaveValue('');
	await page.keyboard.press('Escape');
	await expect(input(page)).toHaveCount(0);
	await expect(treeGrid(page)).toBeFocused();
});

test('"Add sub-row" in the row menu adds a child under that row', async ({ page }) => {
	await treeRow(page, 'Work item 0001').getByRole('button', { name: 'Row actions' }).click();
	await page.getByRole('menuitem', { name: 'Add sub-row' }).click();
	await input(page).fill('Child row');
	await page.keyboard.press('Enter');
	await expect(treeRow(page, 'Child row')).toHaveAttribute('aria-level', '3');
	await expect(treeRow(page, 'Work item 0001')).toHaveAttribute('aria-expanded', 'true');
});

test('an empty group offers "Add row"', async ({ page }) => {
	await treeGrid(page).evaluate((el) => (el.scrollTop = el.scrollHeight));
	const blocked = groupRow(page, 'blocked');
	await expect(blocked.getByTestId('group-count')).toHaveText('0');
	await treeGrid(page)
		.locator('[role="row"]:not([data-group-row])')
		.getByRole('button', { name: 'Add row' })
		.click();
	await input(page).fill('Blocked one');
	await page.keyboard.press('Enter');
	await expect(blocked.getByTestId('group-count')).toHaveText('1');
	await expect(treeRow(page, 'Blocked one')).toContainText('blocked');
});

test('a failed create keeps the text and says so', async ({ page }) => {
	await addBelow(page, treeRow(page, 'Work item 0001'));
	await input(page).fill('fail');
	await page.keyboard.press('Enter');
	await expect(treeGrid(page).getByRole('alert')).toHaveText(
		'Could not save. Press Enter to try again.'
	);
	await expect(input(page)).toHaveValue('fail');
	await expect(input(page)).toHaveAttribute('aria-invalid', 'true');
});

test('"Add row" in the row menu adds a sibling below and announces it', async ({ page }) => {
	await treeRow(page, 'Work item 0001').getByRole('button', { name: 'Row actions' }).click();
	await page.getByRole('menuitem', { name: 'Add row', exact: true }).click();
	await input(page).fill('Sibling row');
	await page.keyboard.press('Enter');
	await expect(treeRow(page, 'Sibling row')).toHaveAttribute('aria-level', '2');
	await expect(page.getByRole('status').filter({ hasText: 'Row added' })).toHaveCount(1);
	// Back on the grid, Enter on the input row puts focus into its text box (text keeps it open).
	await input(page).fill('Draft');
	await treeRow(page, 'Sibling row').click();
	await page.keyboard.press('ArrowDown');
	await page.keyboard.press('Enter');
	await expect(input(page)).toBeFocused();
});

test('the "+" on a group header opens the input at the end of that group', async ({ page }) => {
	const doing = groupRow(page, 'doing');
	await groupRow(page, 'todo').click();
	await doing.click();
	await expect(doing).toHaveAttribute('aria-expanded', 'false');
	await doing.getByTestId('group-add').click();
	// A closed group opens, and the input follows its last row, before the next group.
	await expect(input(page)).toBeFocused();
	const lastDoing = treeRow(page, 'Work item 0059');
	const next = groupRow(page, 'done');
	const [inputBox, lastBox, nextBox] = await Promise.all([input(page), lastDoing, next].map(boxOf));
	expect(inputBox.y).toBeGreaterThan(lastBox.y);
	expect(inputBox.y).toBeLessThan(nextBox.y);
	await input(page).fill('Doing one');
	await page.keyboard.press('Enter');
	await expect(treeRow(page, 'Doing one')).toContainText('doing');
	const savedBox = await boxOf(treeRow(page, 'Doing one'));
	expect(savedBox.y).toBeGreaterThan(lastBox.y);
});

test('Shift+Enter on a group header opens the input at the end of that group', async ({ page }) => {
	const doing = groupRow(page, 'doing');
	// Folding "todo" brings "doing" into the virtualised window.
	await groupRow(page, 'todo').click();
	await doing.click();
	await expect(doing).toHaveAttribute('aria-expanded', 'false');
	await page.keyboard.press('Shift+Enter');
	await expect(input(page)).toBeFocused();
	const [inputBox, lastBox] = await Promise.all(
		[input(page), treeRow(page, 'Work item 0059')].map(boxOf)
	);
	expect(inputBox.y).toBeGreaterThan(lastBox.y);
});
