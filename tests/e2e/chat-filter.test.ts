import { expect, test } from '@playwright/test';

// The filter tabs of the conversation list, through the mock's `filter`. English locale.
const rows = (page: import('@playwright/test').Page) =>
	page.getByRole('main').getByRole('listitem').locator('a');
const tab = (page: import('@playwright/test').Page, name: string) =>
	page.getByRole('tab', { name, exact: true });

test.describe('filtering conversations', () => {
	test.beforeEach(async ({ page }) => {
		await page.goto('/acme/chat');
		// Cold server: the first visit compiles the chat routes (see chat-list.test.ts).
		await expect(page.getByRole('main').getByRole('list')).toBeVisible({ timeout: 30_000 });
	});

	test('All is selected at first and every tab is reachable by name', async ({ page }) => {
		await expect(tab(page, 'All')).toHaveAttribute('aria-selected', 'true');
		for (const name of ['Unread', 'Starred', 'People & groups', 'AI']) {
			await expect(tab(page, name)).toBeVisible();
		}
	});

	test('Unread keeps only conversations with unread messages', async ({ page }) => {
		await tab(page, 'Unread').click();
		await expect(rows(page).first()).toBeVisible({ timeout: 15_000 });
		await expect(page.getByRole('link', { name: /Công việc chung/ })).toBeVisible();
		await expect(page.getByRole('link', { name: /Nhân Sự/ })).toHaveCount(0);
	});

	test('AI keeps only AI conversations', async ({ page }) => {
		await tab(page, 'AI').click();
		await expect(rows(page)).toHaveCount(3, { timeout: 15_000 });
		await expect(page.getByRole('link', { name: /Nhóm sản phẩm/ })).toHaveCount(0);
	});

	test('People & groups leaves the AI conversations out', async ({ page }) => {
		await tab(page, 'People & groups').click();
		await expect(page.getByRole('link', { name: /Nhóm sản phẩm/ })).toBeVisible({
			timeout: 15_000
		});
		await expect(page.getByRole('link', { name: /Nhân Sự/ })).toHaveCount(0);
	});

	test('a tab and a search narrow the list together', async ({ page }) => {
		await tab(page, 'AI').click();
		await page.getByRole('searchbox', { name: 'Search conversations' }).fill('phap');
		await expect(rows(page)).toHaveCount(1, { timeout: 15_000 });
		await expect(rows(page).first()).toContainText('Pháp Chế');
	});

	test('a search with no match under a tab is worded by the search', async ({ page }) => {
		await tab(page, 'AI').click();
		await page.getByRole('searchbox', { name: 'Search conversations' }).fill('zzzz');
		// A search with no match is worded by the search, not the tab.
		await expect(page.getByText('No conversations match “zzzz”')).toBeVisible({ timeout: 15_000 });
	});
});
