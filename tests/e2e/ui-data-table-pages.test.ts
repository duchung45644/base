import { expect, test, type Page } from '@playwright/test';
import { PAGED_TABLE_URL } from './catalogUrls.ts';

// Pagination: the footer in client mode, and server mode with a slow fake endpoint.
const pagedGrid = (page: Page) => page.getByRole('grid', { name: 'Paged items' });
const serverGrid = (page: Page) => page.getByRole('grid', { name: 'Server items' });
const footer = (page: Page, name: string) =>
	page
		.locator('section')
		.filter({ has: page.getByRole('grid', { name }) })
		.getByRole('navigation', { name: 'Pagination' });
const sortBy = (grid: ReturnType<typeof pagedGrid>, header: string) =>
	grid
		.getByRole('columnheader', { name: header })
		.getByRole('button', { name: header, exact: true })
		.click();
const pickPageSize = async (page: Page, nav: ReturnType<typeof footer>, size: string) => {
	await nav.getByRole('combobox', { name: 'Rows per page' }).click();
	await page.getByRole('option', { name: size, exact: true }).click();
};

test.beforeEach(async ({ page }) => {
	await page.goto(PAGED_TABLE_URL);
	await expect(pagedGrid(page).getByText('Work item 0001')).toBeVisible();
});

test.describe('client pagination', () => {
	test('shows the range and moves between pages', async ({ page }) => {
		const nav = footer(page, 'Paged items');
		await expect(nav).toContainText('Showing 1–25 of 120');
		await nav.getByRole('button', { name: 'Next page' }).click();
		await expect(nav).toContainText('Showing 26–50 of 120');
		await expect(pagedGrid(page).getByText('Work item 0026')).toBeVisible();
		await expect(pagedGrid(page).getByText('Work item 0001')).toHaveCount(0);
		await nav.getByRole('button', { name: 'Last page' }).click();
		await expect(nav).toContainText('Showing 101–120 of 120');
		await expect(nav.getByRole('button', { name: 'Page 5' })).toHaveAttribute(
			'aria-current',
			'page'
		);
		await expect(nav.getByRole('button', { name: 'Next page' })).toBeDisabled();
	});

	test('a new page size or a sort goes back to the first page', async ({ page }) => {
		const nav = footer(page, 'Paged items');
		await nav.getByRole('button', { name: 'Page 3' }).click();
		await expect(page.getByTestId('paged-index')).toHaveText('2');
		await pickPageSize(page, nav, '50');
		await expect(nav).toContainText('Showing 1–50 of 120');
		await expect(page.getByTestId('paged-index')).toHaveText('0');

		await nav.getByRole('button', { name: 'Page 2' }).click();
		await expect(page.getByTestId('paged-index')).toHaveText('1');
		await sortBy(pagedGrid(page), 'Hours');
		await expect(page.getByTestId('paged-index')).toHaveText('0');
	});
});

test.describe('server pagination', () => {
	const requests = (page: Page) => page.getByTestId('server-requests');

	test.beforeEach(async ({ page }) => {
		await expect(serverGrid(page).getByText('Work item 0001')).toBeVisible();
	});

	test('keeps the previous rows on screen, dimmed, while the next page loads', async ({ page }) => {
		// A slow endpoint, so the in-between state is long enough to look at.
		await page.goto(`${PAGED_TABLE_URL}?serverLatency=1500`);
		await expect(serverGrid(page).getByText('Work item 0001')).toBeVisible();
		const nav = footer(page, 'Server items');
		await expect(nav).toContainText('Showing 1–25 of 300');
		await nav.getByRole('button', { name: 'Next page' }).click();
		await expect(serverGrid(page)).toHaveAttribute('aria-busy', 'true');
		await expect(serverGrid(page).getByText('Work item 0001')).toBeVisible();
		await expect(serverGrid(page).locator('[data-testid="dt-skeleton"]')).toHaveCount(0);
		await expect(serverGrid(page).getByText('Work item 0026')).toBeVisible();
		await expect(serverGrid(page)).not.toHaveAttribute('aria-busy', 'true');
		await expect(nav).toContainText('Showing 26–50 of 300');
	});

	test('sorting resets the page in one request, never asking for the stale page', async ({
		page
	}) => {
		const nav = footer(page, 'Server items');
		await nav.getByRole('button', { name: 'Page 3' }).click();
		await expect(serverGrid(page).getByText('Work item 0051')).toBeVisible();
		await sortBy(serverGrid(page), 'Hours');
		await expect(requests(page)).toHaveText('p0/25 · p2/25 · p0/25 estimate');
		await pickPageSize(page, nav, '50');
		await expect(requests(page)).toHaveText('p0/25 · p2/25 · p0/25 estimate · p0/50 estimate');
		await expect(nav).toContainText('Showing 1–50 of 300');
	});

	test('filters with the server facets and resets the page', async ({ page }) => {
		const nav = footer(page, 'Server items');
		await nav.getByRole('button', { name: 'Next page' }).click();
		await expect(nav).toContainText('Showing 26–50 of 300');
		await serverGrid(page).getByRole('button', { name: 'Filter Status' }).click();
		const panel = page.getByRole('dialog', { name: 'Filter Status' });
		await expect(panel.locator('[data-facet="todo"] [data-facet-count]')).toHaveText('100');
		await panel.getByRole('checkbox', { name: 'todo' }).click();
		await page.keyboard.press('Escape');
		await expect(nav).toContainText('Showing 1–25 of 100');
		await expect(requests(page)).toContainText('p1/25 · p0/25 f1');
	});
});

test('the first server load shows placeholder rows', async ({ page }) => {
	await page.goto(`${PAGED_TABLE_URL}?serverLatency=1500`);
	await expect(serverGrid(page).getByTestId('dt-skeleton')).toBeVisible();
	await expect(serverGrid(page)).toHaveAttribute('aria-busy', 'true');
	await expect(serverGrid(page).getByText('Work item 0001')).toBeVisible();
	await expect(serverGrid(page).getByTestId('dt-skeleton')).toHaveCount(0);
});
