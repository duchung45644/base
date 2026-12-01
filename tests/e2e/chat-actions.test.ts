import { expect, type Page, test } from '@playwright/test';

// Pin and read marks from the row menu of the conversation list, through the mock's PATCH.
// The mock keeps its marks in the page, so every test starts from the seed. English locale.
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

test('pinning a conversation shows its pin and lifts it to the top', async ({ page }) => {
	await choose(page, 'Nhóm sản phẩm', 'Pin conversation');
	await expect(item(page, 'Nhóm sản phẩm').getByRole('img', { name: 'Pinned' })).toBeVisible({
		timeout: 15_000
	});
	// Pinned conversations lead; the new pin is newer than the three AI pins.
	await expect(page.getByRole('main').getByRole('listitem').first()).toContainText('Nhóm sản phẩm');
});

test('unpinning takes the pin away', async ({ page }) => {
	await choose(page, 'Nhân Sự', 'Unpin');
	await expect(item(page, 'Nhân Sự').getByRole('img', { name: 'Pinned' })).toHaveCount(0, {
		timeout: 15_000
	});
});

test('marking a read conversation unread shows an unread count', async ({ page }) => {
	await expect(item(page, 'Nhóm sản phẩm').getByLabel(/unread messages/)).toHaveCount(0);
	await choose(page, 'Nhóm sản phẩm', 'Mark as unread');
	await expect(item(page, 'Nhóm sản phẩm').getByLabel(/unread messages/)).toBeVisible({
		timeout: 15_000
	});
});

test('marking an unread conversation read clears its count', async ({ page }) => {
	await expect(item(page, 'Công việc chung').getByLabel(/unread messages/)).toBeVisible();
	await choose(page, 'Công việc chung', 'Mark as read');
	await expect(item(page, 'Công việc chung').getByLabel(/unread messages/)).toHaveCount(0, {
		timeout: 15_000
	});
});
