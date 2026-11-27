import { expect, test, type Page } from '@playwright/test';
import { FLAT_TABLE_URL } from './catalogUrls.ts';

// Rows and columns glide to a new order; never under reduced motion, never on scroll, and a
// row is still clicked where it is drawn.
const grid = (page: Page) => page.getByRole('grid', { name: 'Work items' });
const glides = (page: Page) =>
	page.evaluate(
		() =>
			document
				.getAnimations()
				.filter((animation) => animation.id === 'dt-glide' && animation.playState === 'running')
				.length
	);
const sortByHours = (page: Page) =>
	grid(page)
		.getByRole('columnheader', { name: 'Hours' })
		.getByRole('button', { name: 'Hours', exact: true })
		.click();

test.beforeEach(async ({ page }) => {
	await page.goto(FLAT_TABLE_URL);
	await expect(grid(page).getByText('Work item 0001')).toBeVisible();
});

test('a sort glides the rows, and a click lands on the row drawn there', async ({ page }) => {
	await sortByHours(page);
	expect(await glides(page)).toBeGreaterThan(0);
	const first = grid(page).locator('[role="row"][aria-rowindex="2"]');
	const title = (await first.locator('[data-column-id="title"]').textContent())?.trim();
	await first.locator('[data-column-id="assignee"]').click();
	await expect(page.getByTestId('table-opened')).toHaveText(title ?? '');
});

test('a column move glides the cells', async ({ page }) => {
	await grid(page).getByRole('button', { name: 'Assignee: column options' }).click();
	await page.getByRole('menuitem', { name: 'Move left' }).click();
	expect(await glides(page)).toBeGreaterThan(0);
});

test('nothing moves on scroll or under reduced motion', async ({ page }) => {
	await grid(page).evaluate((element) => (element.scrollTop = 2000));
	await expect(grid(page).getByText('Work item 0060')).toBeVisible();
	expect(await glides(page)).toBe(0);

	await page.emulateMedia({ reducedMotion: 'reduce' });
	await sortByHours(page);
	await expect(page.getByTestId('table-sorting')).toHaveText('estimate↑');
	expect(await glides(page)).toBe(0);
	await grid(page).getByRole('button', { name: 'Assignee: column options' }).click();
	await page.getByRole('menuitem', { name: 'Move left' }).click();
	expect(await glides(page)).toBe(0);
});
