import { expect, type Page, test } from '@playwright/test';

// The conversation screen of /:workspace/chat/:conversationId: header, messages, states. English locale.
const log = (page: Page) => page.getByRole('log', { name: 'Messages' });

test('a row opens the conversation with its header, day chip and the newest messages at the bottom', async ({
	page
}) => {
	await page.goto('/acme/chat');
	// Cold server: the first visit compiles the chat routes (see chat-list.test.ts).
	await expect(page.getByRole('main').getByRole('list')).toBeVisible({ timeout: 30_000 });
	await page.getByRole('link', { name: /Nhóm sản phẩm/ }).click();
	await expect(page.getByRole('heading', { level: 1, name: 'Nhóm sản phẩm' })).toBeVisible({
		timeout: 15_000
	});
	await expect(page.getByText('8 members')).toBeVisible();
	await expect(log(page).getByText('Today')).toBeVisible();
	// The first page is scrolled to its newest message: the box ends at its bottom.
	await expect
		.poll(() =>
			log(page).evaluate((box) => Math.abs(box.scrollHeight - box.clientHeight - box.scrollTop))
		)
		.toBeLessThan(4);
});

test('scrolling up loads the older messages and keeps the reader in place', async ({ page }) => {
	await page.goto('/acme/chat/c-abc');
	await expect(log(page).getByRole('listitem').first()).toBeVisible({ timeout: 30_000 });
	const before = await log(page).getByRole('listitem').count();
	await log(page).evaluate((box) => box.scrollTo(0, 0));
	await expect
		.poll(() => log(page).getByRole('listitem').count(), { timeout: 15_000 })
		.toBeGreaterThan(before);
	// Not left at the very top: the reader's message was kept where it was.
	expect(await log(page).evaluate((box) => box.scrollTop)).toBeGreaterThan(0);
});

test('a conversation with no messages says so', async ({ page }) => {
	await page.goto('/acme/chat/c-older-1');
	await expect(page.getByText('No messages yet')).toBeVisible({ timeout: 30_000 });
	await expect(page.getByText('Say hello to Nhóm dự án 01 first.')).toBeVisible();
});

test('an unknown conversation says so and links back to the list', async ({ page }) => {
	await page.goto('/acme/chat/does-not-exist');
	await expect(page.getByText('Conversation not found')).toBeVisible({ timeout: 30_000 });
	await expect(page.getByRole('link', { name: 'Back to conversations' }).first()).toBeVisible();
});

test('a failed load says so and Retry loads the messages', async ({ page }) => {
	test.setTimeout(60_000);
	await page.goto('/acme/chat/c-hr');
	// The mock fails the first four calls (the request and the client's three retries).
	await expect(page.getByText("Couldn't load the messages")).toBeVisible({ timeout: 40_000 });
	await page.getByRole('button', { name: 'Retry' }).click();
	await expect(log(page).getByRole('listitem').first()).toBeVisible({ timeout: 15_000 });
});

test.describe('on a phone', () => {
	test.use({ viewport: { width: 390, height: 844 } });

	test('the conversation replaces the list, and the back arrow returns to it', async ({ page }) => {
		await page.goto('/acme/chat/c-abc');
		await expect(page.getByRole('heading', { level: 1, name: 'Nhóm thử' })).toBeVisible({
			timeout: 30_000
		});
		await expect(page.getByRole('searchbox', { name: 'Search conversations' })).toBeHidden();
		await page.getByRole('link', { name: 'Back to conversations' }).click();
		await expect(page.getByRole('searchbox', { name: 'Search conversations' })).toBeVisible();
	});
});
