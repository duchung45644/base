import { expect, test, type Locator, type Page } from '@playwright/test';
import { FLAT_TABLE_URL, TREE_TABLE_URL } from './catalogUrls.ts';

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
	await page.goto(FLAT_TABLE_URL);
	await expect(rowNamed(page, 'Work item 0001')).toBeVisible();
});

test('2,000 rows render only what is on screen', async ({ page }) => {
	expect(await bodyRows(page).count()).toBeLessThan(60);
	// The header row counts too; virtualised rows carry their own index.
	await expect(grid(page)).toHaveAttribute('aria-rowcount', '2001');
	await grid(page).evaluate((el) => (el.scrollTop = el.scrollHeight));
	await expect(rowNamed(page, 'Work item 2000')).toBeVisible();
	await expect(rowNamed(page, 'Work item 2000')).toHaveAttribute('aria-rowindex', '2001');
});

test('a header click sorts; a second click reverses', async ({ page }) => {
	const hours = grid(page).getByRole('columnheader', { name: 'Hours' });
	const sortButton = hours.getByRole('button', { name: 'Hours', exact: true });
	await sortButton.click();
	await expect(page.getByTestId('table-sorting')).toHaveText('estimate↑');
	await expect(hours).toHaveAttribute('aria-sort', 'ascending');
	await sortButton.click();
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

test('a row click opens it; the checkbox and editable cells do not', async ({ page }) => {
	const row = rowNamed(page, 'Work item 0007');
	await row.getByRole('checkbox').click();
	await expect(page.getByTestId('table-opened')).toHaveText('—');
	// The title can be edited: a click focuses that cell instead (double-click edits).
	await row.getByText('Work item 0007').click();
	await expect(page.getByTestId('table-opened')).toHaveText('—');
	await row.locator('[data-column-id="assignee"]').click();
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

test.describe('groups and tree rows', () => {
	const treeGrid = (page: Page) => page.getByRole('treegrid', { name: 'Grouped items' });
	const groupRow = (page: Page, key: string) =>
		treeGrid(page).locator('[data-group-row]').filter({ hasText: key });
	const treeRow = (page: Page, title: string) =>
		treeGrid(page)
			.getByRole('row')
			.filter({ has: page.getByText(title, { exact: true }) });

	// The flat table's beforeEach ran first; these tests use the tree page.
	test.beforeEach(async ({ page }) => {
		await page.goto(TREE_TABLE_URL);
		await treeGrid(page).scrollIntoViewIfNeeded();
	});

	test('rows without a group key share a "(None)" group', async ({ page }) => {
		await treeGrid(page).evaluate((el) => (el.scrollTop = el.scrollHeight));
		const none = groupRow(page, '(None)');
		await expect(none.getByTestId('group-label')).toHaveText('(None)');
		await expect(none.getByTestId('group-count')).toHaveText('3');
		await expect(treeRow(page, 'Unsorted item 1')).toBeVisible();
	});

	test('the first column header expands and collapses everything loaded', async ({ page }) => {
		const foldAll = treeGrid(page).getByTestId('fold-all');
		await treeRow(page, 'Work item 0004').getByRole('button', { name: 'Expand' }).click();
		await expect(treeRow(page, 'Work item 0004.1')).toBeVisible();
		await expect(foldAll).toHaveAccessibleName('Collapse all');

		await foldAll.click();
		await expect(groupRow(page, 'todo')).toHaveAttribute('aria-expanded', 'false');
		await expect(groupRow(page, 'doing')).toHaveAttribute('aria-expanded', 'false');
		await expect(treeRow(page, 'Work item 0001')).toHaveCount(0);
		await expect(foldAll).toHaveAccessibleName('Expand all');
		await expect(foldAll).toHaveAttribute('aria-expanded', 'false');

		await foldAll.click();
		await expect(groupRow(page, 'todo')).toHaveAttribute('aria-expanded', 'true');
		// The loaded parent opens again too; rows never loaded stay closed.
		await expect(treeRow(page, 'Work item 0004.1')).toBeVisible();
		await expect(foldAll).toHaveAccessibleName('Collapse all');
	});

	test('a group header collapses and expands its rows', async ({ page }) => {
		const todo = groupRow(page, 'todo');
		await expect(todo).toHaveAttribute('aria-expanded', 'true');
		await expect(todo.getByTestId('group-count')).toHaveText('20');
		await expect(treeRow(page, 'Work item 0001')).toBeVisible();

		await todo.click();
		await expect(todo).toHaveAttribute('aria-expanded', 'false');
		await expect(treeRow(page, 'Work item 0001')).toHaveCount(0);
		await groupRow(page, 'doing').click();
		await expect(groupRow(page, 'done').getByTestId('group-count')).toHaveText('20/25');
		await todo.click();
		await expect(treeRow(page, 'Work item 0001')).toBeVisible();
	});

	test('a group checkbox selects every row in the group', async ({ page }) => {
		const box = groupRow(page, 'todo').getByRole('checkbox', { name: 'Select all in todo' });
		await box.click();
		await expect(page.getByTestId('tree-selected')).toHaveText('20');
		await expect(box).toHaveAttribute('aria-checked', 'true');

		await treeRow(page, 'Work item 0001').getByRole('checkbox').click();
		await expect(page.getByTestId('tree-selected')).toHaveText('19');
		await expect(box).toHaveAttribute('aria-checked', 'mixed');
		await box.click();
		await expect(page.getByTestId('tree-selected')).toHaveText('20');
	});

	test('expanding a row loads its children lazily', async ({ page }) => {
		const parent = treeRow(page, 'Work item 0004');
		await parent.getByRole('button', { name: 'Expand' }).click();
		await expect(treeGrid(page).getByText('Loading…')).toBeVisible();
		await expect(treeRow(page, 'Work item 0004.1')).toBeVisible();
		await expect(parent).toHaveAttribute('aria-expanded', 'true');
		await expect(treeRow(page, 'Work item 0004.1')).toHaveAttribute('aria-level', '3');

		await parent.getByRole('button', { name: 'Collapse' }).click();
		await expect(treeRow(page, 'Work item 0004.1')).toHaveCount(0);
	});

	test('a failed load closes the row again; opening it again retries', async ({ page }) => {
		const parent = treeRow(page, 'Work item 0010');
		await parent.getByRole('button', { name: 'Expand' }).click();
		await expect(treeGrid(page).getByText('Loading…')).toBeVisible();
		const retry = parent.getByRole('button', { name: 'Could not load. Open again to retry.' });
		await expect(retry).toBeVisible();
		await expect(parent).toHaveAttribute('aria-expanded', 'false');

		await retry.click();
		await expect(treeRow(page, 'Work item 0010.1')).toBeVisible();
	});

	test('ArrowRight opens a row, then enters its cells; ArrowLeft goes back up and closes', async ({
		page
	}) => {
		const parent = treeRow(page, 'Work item 0004');
		const child = treeRow(page, 'Work item 0004.1');
		const activeCell = (row: Locator) => row.locator('[data-active-cell="true"]');
		await parent.getByText('Work item 0004', { exact: true }).click();
		await expect(parent).toHaveAttribute('data-active', 'true');

		await page.keyboard.press('ArrowRight');
		await expect(child).toBeVisible();
		// Open row: ArrowRight goes into its cells (WAI-ARIA treegrid), then along them.
		await page.keyboard.press('ArrowRight');
		await expect(activeCell(parent)).toHaveAttribute('data-column-id', 'title');
		await page.keyboard.press('ArrowRight');
		await expect(activeCell(parent)).toHaveAttribute('data-column-id', 'status');
		await page.keyboard.press('ArrowDown');
		await expect(activeCell(child)).toHaveAttribute('data-column-id', 'status');
		await page.keyboard.press('ArrowLeft');
		await page.keyboard.press('ArrowLeft');
		await expect(activeCell(child)).toHaveCount(0);
		await expect(child).toHaveAttribute('data-active', 'true');

		await page.keyboard.press('ArrowLeft');
		await expect(parent).toHaveAttribute('data-active', 'true');
		await page.keyboard.press('ArrowLeft');
		await expect(treeRow(page, 'Work item 0004.1')).toHaveCount(0);
		await page.keyboard.press('ArrowLeft');
		await expect(groupRow(page, 'todo')).toHaveAttribute('data-active', 'true');
		await page.keyboard.press('ArrowLeft');
		await expect(groupRow(page, 'todo')).toHaveAttribute('aria-expanded', 'false');
	});

	test('closing a parent moves the active row onto it, not onto a neighbour', async ({ page }) => {
		const parent = treeRow(page, 'Work item 0004');
		await parent.getByRole('button', { name: 'Expand' }).click();
		const child = treeRow(page, 'Work item 0004.2');
		await child.getByText('Work item 0004.2', { exact: true }).click();
		await expect(child).toHaveAttribute('data-active', 'true');

		await parent.getByRole('button', { name: 'Collapse' }).click();
		await expect(parent).toHaveAttribute('data-active', 'true');
		await expect(treeGrid(page)).toHaveAttribute('aria-activedescendant', /-item-4$/);
	});

	test('select-all leaves out rows inside a closed parent', async ({ page }) => {
		const parent = treeRow(page, 'Work item 0004');
		await parent.getByRole('button', { name: 'Expand' }).click();
		await expect(treeRow(page, 'Work item 0004.1')).toBeVisible();
		await parent.getByRole('button', { name: 'Collapse' }).click();
		await parent.getByText('Work item 0004', { exact: true }).click();

		await page.keyboard.press('ControlOrMeta+a');
		await expect(page.getByTestId('tree-selected')).toHaveText('63');
	});

	test('Space on a group header selects its rows; Enter folds it', async ({ page }) => {
		const todo = groupRow(page, 'todo');
		await expect(todo).toHaveAttribute('aria-posinset', '1');
		await expect(todo).toHaveAttribute('aria-setsize', '5');
		await expect(todo).toHaveAttribute('aria-rowindex', '2');
		await expect(treeGrid(page)).toHaveAttribute('aria-rowcount', '70');

		await todo.click({ position: { x: 300, y: 10 } });
		await page.keyboard.press('Enter');
		await expect(todo).toHaveAttribute('aria-expanded', 'true');
		await page.keyboard.press('Space');
		await expect(page.getByTestId('tree-selected')).toHaveText('20');
		await expect(todo).toHaveAttribute('aria-expanded', 'true');
	});
});
