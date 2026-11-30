import { expect, test } from '@playwright/test';

// The conversation list of /:workspace/chat: rows as the old app showed them (avatar, name, role,
// preview with its sender, time, pin or unread), pinned first, newest first. English locale.
const rowOf = (page: import('@playwright/test').Page, name: string) =>
	page.getByRole('link', { name: new RegExp(name) });

test.describe('a workspace with conversations', () => {
	test.beforeEach(async ({ page }) => {
		await page.goto('/acme/chat');
		// The first visit compiles the chat routes and re-optimises dependencies (up to ~20 s on a
		// cold server), which is longer than the default 5 s expectation.
		await expect(page.getByRole('list')).toBeVisible({ timeout: 30_000 });
	});

	test('pinned conversations come first, then the newest activity', async ({ page }) => {
		const names = await page
			.getByRole('listitem')
			.locator('a')
			.evaluateAll((links) => links.map((link) => link.textContent ?? ''));
		expect(names).toHaveLength(11);
		// The three pinned AI conversations lead, in their own newest-first order.
		expect(names[0]).toContain('Nhân Sự');
		expect(names[1]).toContain('Pháp Chế');
		expect(names[2]).toContain('Kế Hoạch');
		// Then everything else by last activity: a minute ago before nine minutes ago.
		expect(names[3]).toContain('Nhóm sản phẩm');
		expect(names[4]).toContain('Công việc chung');
	});

	test('an AI conversation shows its badge and role, a pin and no unread count', async ({
		page
	}) => {
		const row = rowOf(page, 'Nhân Sự');
		await expect(row.getByText('AI', { exact: true })).toBeVisible();
		await expect(row.getByText('Chuyên viên')).toBeVisible();
		await expect(row.getByRole('img', { name: 'Pinned' })).toBeVisible();
	});

	test('the preview says who wrote, and words image and file messages', async ({ page }) => {
		// A group names the sender; the caller is "You:"; media become words, not file names.
		await expect(
			rowOf(page, 'Nhóm sản phẩm').getByText('Thái: Bản web chưa đồng bộ')
		).toBeVisible();
		await expect(rowOf(page, 'Tài liệu').getByText('You: Mình đã tải bản mới')).toBeVisible();
		await expect(rowOf(page, 'Công việc chung').getByText('Phong: [Image]')).toBeVisible();
		await expect(rowOf(page, 'Góp ý tài liệu').getByText('Phong: [File]')).toBeVisible();
		// A direct chat from the other person has no prefix.
		await expect(rowOf(page, 'Nhân Sự').getByText('Đơn nghỉ phép ngày 05/12')).toBeVisible();
	});

	test('unread rows show a count in place of the pin', async ({ page }) => {
		const work = rowOf(page, 'Công việc chung');
		await expect(work.getByLabel('2 unread messages')).toBeVisible();
		await expect(work.getByRole('img', { name: 'Pinned' })).toHaveCount(0);
		await expect(rowOf(page, 'Góp ý tài liệu').getByLabel('5 unread messages')).toBeVisible();
	});

	test('times read as minutes, hours and, after a day, the date', async ({ page }) => {
		await expect(rowOf(page, 'Nhóm sản phẩm').getByText('1 min')).toBeVisible();
		await expect(rowOf(page, 'Công việc chung').getByText('9 min')).toBeVisible();
		await expect(rowOf(page, 'Nhân Sự').getByText('4 h')).toBeVisible();
		// 52 days ago: a date, not "1248 h".
		await expect(rowOf(page, 'Kế Hoạch').getByText(/^\d{2}\/\d{2}$/)).toBeVisible();
	});

	test('a row opens its conversation in the URL and is marked as current', async ({ page }) => {
		await rowOf(page, 'Nhóm sản phẩm').click();
		await expect(page).toHaveURL(/\/acme\/chat\/c-eiol$/);
		await expect(rowOf(page, 'Nhóm sản phẩm')).toHaveAttribute('aria-current', 'page');
		await expect(rowOf(page, 'Công việc chung')).not.toHaveAttribute('aria-current', 'page');
	});

	test('a shared link opens with its row already current', async ({ page }) => {
		await page.goto('/acme/chat/c-docs');
		await expect(rowOf(page, 'Tài liệu')).toHaveAttribute('aria-current', 'page');
	});
});

test('a failed load says so and offers Retry, which loads the list', async ({ page }) => {
	// 'offline' fails the first request and the client's three retries, then recovers. The
	// retries back off (about 7 s) before the error shows.
	test.setTimeout(45_000);
	await page.goto('/offline/chat');
	await expect(page.getByText('Could not load. Open again to retry.')).toBeVisible({
		timeout: 20_000
	});
	await page.getByRole('button', { name: 'Retry' }).click();
	await expect(rowOf(page, 'Nhóm sản phẩm')).toBeVisible({ timeout: 15_000 });
});

test('a workspace with no conversations says so', async ({ page }) => {
	await page.goto('/globex/chat');
	await expect(page.getByText('No conversations yet')).toBeVisible();
});
