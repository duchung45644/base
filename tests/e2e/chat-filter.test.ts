import { expect, test } from '@playwright/test';

// The filter menu of the conversation list, through the mock's `filter`. English locale.
const rows = (page: import('@playwright/test').Page) =>
	page.getByRole('main').getByRole('listitem').locator('a');
const filterButton = (page: import('@playwright/test').Page) =>
	page.getByRole('button', { name: 'Filter conversations' });
/** Picks a filter in the menu; the button shows the choice. */
async function choose(page: import('@playwright/test').Page, name: string): Promise<void> {
	await filterButton(page).click();
	await page.getByRole('menuitemradio', { name, exact: true }).click();
}

test.describe('filtering conversations', () => {
	test.beforeEach(async ({ page }) => {
		await page.goto('/acme/chat');
		// Cold server: the first visit compiles the chat routes (see chat-list.test.ts).
		await expect(page.getByRole('main').getByRole('list')).toBeVisible({ timeout: 30_000 });
	});

	test('All is chosen at first and every filter is in the menu', async ({ page }) => {
		await expect(filterButton(page)).toContainText('All');
		await filterButton(page).click();
		await expect(page.getByRole('menuitemradio', { name: 'All', exact: true })).toHaveAttribute(
			'aria-checked',
			'true'
		);
		for (const name of ['Unread', 'Starred', 'People & groups', 'AI']) {
			await expect(page.getByRole('menuitemradio', { name, exact: true })).toBeVisible();
		}
	});

	test('Unread keeps only conversations with unread messages', async ({ page }) => {
		await choose(page, 'Unread');
		await expect(rows(page).first()).toBeVisible({ timeout: 15_000 });
		await expect(page.getByRole('link', { name: /Công việc chung/ })).toBeVisible();
		await expect(page.getByRole('link', { name: /Nhân Sự/ })).toHaveCount(0);
	});

	test('AI keeps only AI conversations', async ({ page }) => {
		await choose(page, 'AI');
		await expect(rows(page)).toHaveCount(3, { timeout: 15_000 });
		await expect(page.getByRole('link', { name: /Nhóm sản phẩm/ })).toHaveCount(0);
	});

	test('People & groups leaves the AI conversations out', async ({ page }) => {
		await choose(page, 'People & groups');
		await expect(page.getByRole('link', { name: /Nhóm sản phẩm/ })).toBeVisible({
			timeout: 15_000
		});
		await expect(page.getByRole('link', { name: /Nhân Sự/ })).toHaveCount(0);
	});

	test('a filter and a search narrow the list together', async ({ page }) => {
		await choose(page, 'AI');
		await page.getByRole('searchbox', { name: 'Search conversations' }).fill('phap');
		await expect(rows(page)).toHaveCount(1, { timeout: 15_000 });
		await expect(rows(page).first()).toContainText('Pháp Chế');
	});

	test('a search with no match under a filter is worded by the search', async ({ page }) => {
		await choose(page, 'AI');
		await page.getByRole('searchbox', { name: 'Search conversations' }).fill('zzzz');
		// A search with no match is worded by the search, not the filter.
		await expect(page.getByText('No conversations match “zzzz”')).toBeVisible({ timeout: 15_000 });
	});
});
