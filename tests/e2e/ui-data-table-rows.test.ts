import { expect, test, type Page } from '@playwright/test';
import { FLAT_TABLE_URL } from './catalogUrls.ts';

// Row affordances: the "open" (↗) button, and rubber-band (marquee) selection.
const grid = (page: Page) => page.getByRole('grid', { name: 'Work items' });
const rowNamed = (page: Page, title: string) =>
	grid(page).getByRole('row').filter({ hasText: title });
const selectedTitles = (page: Page) =>
	grid(page)
		.locator('[role="row"][aria-selected="true"] [data-column-id="title"]')
		.allTextContents()
		.then((titles) => titles.map((title) => title.trim()));
const cellCentre = async (page: Page, title: string) => {
	const box = await rowNamed(page, title).locator('[data-column-id="assignee"]').boundingBox();
	if (!box) throw new Error(`no row ${title}`);
	return { x: box.x + box.width / 2, y: box.y + box.height / 2 };
};
/** Presses on `from`'s assignee cell and releases on `to`'s. */
const drawBox = async (page: Page, from: string, to: string, modifier?: 'Shift') => {
	const start = await cellCentre(page, from);
	const end = await cellCentre(page, to);
	if (modifier) await page.keyboard.down(modifier);
	await page.mouse.move(start.x, start.y);
	await page.mouse.down();
	await page.mouse.move(end.x + 30, end.y, { steps: 6 });
	await page.mouse.up();
	if (modifier) await page.keyboard.up(modifier);
};

test.beforeEach(async ({ page }) => {
	await page.goto(FLAT_TABLE_URL);
	await expect(grid(page).getByText('Work item 0001')).toBeVisible();
	// The whole table on screen: mouse coordinates below the fold would hit the page instead.
	await page
		.getByRole('heading', { name: 'Data table', exact: true, level: 2 })
		.evaluate((heading) => heading.scrollIntoView({ block: 'start' }));
});

test('the open button shows on hover and opens the row', async ({ page }) => {
	const row = rowNamed(page, 'Work item 0003');
	const open = row.getByRole('button', { name: 'Open' });
	await expect(open).toHaveCSS('opacity', '0');
	await row.hover();
	await expect(open).toHaveCSS('opacity', '1');
	await open.click();
	await expect(page.getByTestId('table-opened')).toHaveText('Work item 0003');
	await expect(row).toHaveAttribute('aria-selected', 'false');
});

test('a drag across rows selects them; Shift adds; the release opens nothing', async ({ page }) => {
	await drawBox(page, 'Work item 0002', 'Work item 0004');
	expect(await selectedTitles(page)).toEqual([
		'Work item 0002',
		'Work item 0003',
		'Work item 0004'
	]);
	await expect(page.getByTestId('table-opened')).toHaveText('—');
	await expect(grid(page).locator('[data-marquee-box]')).toHaveCount(0);

	await drawBox(page, 'Work item 0007', 'Work item 0006', 'Shift');
	expect(await selectedTitles(page)).toEqual([
		'Work item 0002',
		'Work item 0003',
		'Work item 0004',
		'Work item 0006',
		'Work item 0007'
	]);

	// A new box without Shift replaces the selection.
	await drawBox(page, 'Work item 0005', 'Work item 0005');
	expect(await selectedTitles(page)).toEqual(['Work item 0005']);
});

test('Esc cancels the box and restores the selection', async ({ page }) => {
	await drawBox(page, 'Work item 0002', 'Work item 0002');
	const start = await cellCentre(page, 'Work item 0004');
	const end = await cellCentre(page, 'Work item 0008');
	await page.mouse.move(start.x, start.y);
	await page.mouse.down();
	await page.mouse.move(end.x, end.y, { steps: 6 });
	await expect(grid(page).locator('[data-marquee-box]')).toBeVisible();
	await page.keyboard.press('Escape');
	await expect(grid(page).locator('[data-marquee-box]')).toHaveCount(0);
	await page.mouse.up();
	expect(await selectedTitles(page)).toEqual(['Work item 0002']);
});

test('dragging to the bottom edge scrolls and keeps selecting', async ({ page }) => {
	const start = await cellCentre(page, 'Work item 0002');
	const box = await grid(page).boundingBox();
	if (!box) throw new Error('no grid');
	await page.mouse.move(start.x, start.y);
	await page.mouse.down();
	await page.mouse.move(start.x, box.y + box.height - 4, { steps: 8 });
	await expect.poll(() => grid(page).evaluate((element) => element.scrollTop)).toBeGreaterThan(0);
	await page.mouse.up();
	await expect(grid(page)).toHaveAttribute('aria-multiselectable', 'true');
	const count = await grid(page).locator('[role="row"][aria-selected="true"]').count();
	expect(count).toBeGreaterThan(9);
});
