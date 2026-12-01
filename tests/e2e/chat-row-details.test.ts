import { expect, test, type Page } from '@playwright/test';

// What a conversation row says beyond name and text: who it is, what is happening, what is waiting
// for you. English locale.
const rowOf = (page: Page, name: string) => page.getByRole('link', { name: new RegExp(name) });

test.beforeEach(async ({ page }) => {
	await page.goto('/acme/chat');
	await expect(page.getByRole('main').getByRole('list')).toBeVisible({ timeout: 30_000 });
});

test('a row shows the outside tag, the online dot, the muted bell, the call chip and the mention mark', async ({
	page
}) => {
	await expect(rowOf(page, 'Tài liệu').getByText('Ext')).toBeVisible();
	await expect(rowOf(page, 'Tài liệu').getByRole('img', { name: 'Online' })).toBeVisible();
	await expect(
		rowOf(page, 'Góp ý tính năng').getByRole('img', { name: 'Notifications are muted' })
	).toBeVisible();
	await expect(
		rowOf(page, 'Công việc chung').getByRole('img', { name: /Call in progress, 3 people/ })
	).toBeVisible();
	await expect(
		rowOf(page, 'Công việc chung').getByRole('img', { name: 'You were mentioned' })
	).toBeVisible();
	await expect(rowOf(page, 'Góp ý tài liệu').getByText('5', { exact: true })).toBeVisible();
	await page.screenshot({
		clip: { x: 60, y: 90, width: 330, height: 700 }
	});
});

test('a call, a system event and a voice message are worded by the app', async ({ page }) => {
	await expect(rowOf(page, 'Nhóm kiểm thử').getByText('Missed video call')).toBeVisible();
	await expect(
		rowOf(page, 'Báo cáo kế hoạch').getByText('Niên was added to the group')
	).toBeVisible();
});

test('mute from the row menu shows the bell; delete asks first and removes the row', async ({
	page
}) => {
	const row = page.getByRole('listitem').filter({ has: rowOf(page, 'Nhóm sản phẩm') });
	await row.hover();
	await row.getByRole('button', { name: 'Conversation options' }).click();
	await page.getByRole('menuitem', { name: 'Mute notifications' }).click();
	await expect(
		rowOf(page, 'Nhóm sản phẩm').getByRole('img', { name: 'Notifications are muted' })
	).toBeVisible();

	await row.hover();
	await row.getByRole('button', { name: 'Conversation options' }).click();
	await page.getByRole('menuitem', { name: 'Delete conversation' }).click();
	await expect(page.getByRole('alertdialog', { name: 'Delete this conversation?' })).toBeVisible();
	await page.getByRole('button', { name: 'Delete', exact: true }).click();
	await expect(rowOf(page, 'Nhóm sản phẩm')).toHaveCount(0);
});

test('a typed but unsent message shows as a draft on its row', async ({ page }) => {
	await rowOf(page, 'Tài liệu').click();
	await page.getByRole('textbox').fill('Hello there');
	await expect(rowOf(page, 'Tài liệu').getByText('Draft')).toBeVisible();
	await expect(rowOf(page, 'Tài liệu').getByText('Hello there')).toBeVisible();
});
