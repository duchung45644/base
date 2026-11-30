import { expect, type Page, test } from '@playwright/test';

// Sending from the composer of a conversation, through the mock's POST. English locale.
const log = (page: Page) => page.getByRole('log', { name: 'Messages' });
const composer = (page: Page) => page.getByRole('textbox', { name: 'Write a message' });

test.beforeEach(async ({ page }) => {
	await page.goto('/acme/chat/c-abc');
	// Cold server: the first visit compiles the chat routes (see chat-list.test.ts).
	await expect(composer(page)).toBeVisible({ timeout: 30_000 });
	await expect(log(page).getByRole('listitem').first()).toBeVisible();
});

test('Send is off until there is text', async ({ page }) => {
	const send = page.getByRole('button', { name: 'Send' });
	await expect(send).toBeDisabled();
	await composer(page).fill('   ');
	await expect(send).toBeDisabled();
	await composer(page).fill('Xin chào');
	await expect(send).toBeEnabled();
});

test('Enter sends: the text shows once at the bottom and the box is cleared', async ({ page }) => {
	await composer(page).fill('Xin chào cả nhóm');
	await composer(page).press('Enter');
	await expect(composer(page)).toHaveValue('');
	await expect(log(page).getByText('Xin chào cả nhóm')).toHaveCount(1, { timeout: 15_000 });
	await expect(page.getByText('Sending…')).toHaveCount(0, { timeout: 15_000 });
	await expect(log(page).getByRole('listitem').last()).toContainText('Xin chào cả nhóm');
});

test('Shift+Enter writes a new line instead of sending', async ({ page }) => {
	await composer(page).fill('dòng một');
	await composer(page).press('Shift+Enter');
	await composer(page).pressSequentially('dòng hai');
	await expect(composer(page)).toHaveValue('dòng một\ndòng hai');
	await expect(log(page).getByText('dòng một')).toHaveCount(0);
});

test('a refused message says so and Retry sends it once', async ({ page }) => {
	await composer(page).fill('gửi thử #fail');
	await page.getByRole('button', { name: 'Send' }).click();
	await expect(page.getByText('Not sent')).toBeVisible({ timeout: 15_000 });
	await expect(log(page).getByText('gửi thử #fail')).toHaveCount(1);
	await page.getByRole('button', { name: 'Retry' }).click();
	await expect(page.getByText('Not sent')).toHaveCount(0, { timeout: 15_000 });
	await expect(log(page).getByText('gửi thử #fail')).toHaveCount(1);
});
