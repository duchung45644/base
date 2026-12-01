import { expect, test } from '@playwright/test';

// Searching the conversation list of /:workspace/chat by name, through the mock's `q`. English locale.
test.describe('searching conversations', () => {
	test.beforeEach(async ({ page }) => {
		await page.goto('/acme/chat');
		// Cold server: the first visit compiles the chat routes (see chat-list.test.ts).
		await expect(page.getByRole('main').getByRole('list')).toBeVisible({ timeout: 30_000 });
	});

	test('typing a name, without accents, narrows the list to the matches', async ({ page }) => {
		await page.getByRole('searchbox', { name: 'Search conversations' }).fill('phap che');
		const rows = page.getByRole('main').getByRole('listitem').locator('a');
		await expect(rows).toHaveCount(1, { timeout: 15_000 });
		await expect(rows.first()).toContainText('Pháp Chế');
	});

	test('a search with no match says so and keeps the box', async ({ page }) => {
		const box = page.getByRole('searchbox', { name: 'Search conversations' });
		await box.fill('zzzz');
		await expect(page.getByText('No conversations match “zzzz”')).toBeVisible({ timeout: 15_000 });
		await expect(box).toHaveValue('zzzz');
	});

	test('clearing the box brings the whole list back', async ({ page }) => {
		const box = page.getByRole('searchbox', { name: 'Search conversations' });
		await box.fill('phap che');
		await expect(page.getByRole('main').getByRole('listitem').locator('a')).toHaveCount(1, {
			timeout: 15_000
		});
		await page.getByRole('button', { name: 'Clear search' }).click();
		await expect(page.getByRole('main').getByRole('listitem').locator('a')).toHaveCount(30, {
			timeout: 15_000
		});
	});
});
