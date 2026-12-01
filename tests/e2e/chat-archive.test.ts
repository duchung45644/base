import { expect, type Page, test } from '@playwright/test';

// Archive from the row menu and the archive view. The mock keeps its marks in the page. English locale.
const item = (page: Page, name: string) =>
	page
		.getByRole('main')
		.getByRole('listitem')
		.filter({ has: page.getByRole('link', { name: new RegExp(name) }) });

async function choose(page: Page, name: string, action: string): Promise<void> {
	const row = item(page, name);
	await row.hover();
	await row.getByRole('button', { name: 'Conversation options' }).click();
	await page.getByRole('menuitem', { name: action }).click();
}

test.beforeEach(async ({ page }) => {
	await page.goto('/acme/chat');
	// Cold server: the first visit compiles the chat routes (see chat-list.test.ts).
	await expect(page.getByRole('main').getByRole('list')).toBeVisible({ timeout: 30_000 });
});

test('an archived conversation is not in the default list but is in the archive view', async ({
	page
}) => {
	await expect(page.getByRole('link', { name: /Dự án đã xong/ })).toHaveCount(0);
	await page.getByRole('button', { name: 'Archived', exact: true }).click();
	await expect(page.getByRole('link', { name: /Dự án đã xong/ })).toBeVisible({ timeout: 15_000 });
	await expect(page.getByRole('main').getByRole('listitem')).toHaveCount(1);
});

test('archiving a conversation moves it out of the list', async ({ page }) => {
	await choose(page, 'Nhóm sản phẩm', 'Archive');
	await expect(page.getByRole('link', { name: /Nhóm sản phẩm/ })).toHaveCount(0, {
		timeout: 15_000
	});
	await page.getByRole('button', { name: 'Archived', exact: true }).click();
	await expect(page.getByRole('link', { name: /Nhóm sản phẩm/ })).toBeVisible({ timeout: 15_000 });
});

test('unarchiving brings it back to the default list', async ({ page }) => {
	await page.getByRole('button', { name: 'Archived', exact: true }).click();
	await choose(page, 'Dự án đã xong', 'Unarchive');
	await expect(page.getByText('Nothing in this tab')).toBeVisible({ timeout: 15_000 });
	// It is 20 days old, so on the second page of the default list: find it by search.
	await page.getByRole('button', { name: 'Archived', exact: true }).click();
	await page.getByRole('searchbox', { name: 'Search conversations' }).fill('da xong');
	await expect(page.getByRole('link', { name: /Dự án đã xong/ })).toBeVisible({ timeout: 15_000 });
});
