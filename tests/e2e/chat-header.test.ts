import { expect, test } from '@playwright/test';

// The bar above an open conversation: who it is, how many are in it, and the tools beside it
// (shell only for now). English locale.
test('the header shows the name and members, with the tools listed but not yet available', async ({
	page
}) => {
	await page.goto('/acme/chat/c-eiol');
	const header = page.getByRole('main').getByRole('heading', { level: 1 });
	await expect(header).toHaveText('Nhóm sản phẩm', { timeout: 30_000 });
	await expect(page.getByRole('main').getByText(/\d+ members?/)).toBeVisible();
	for (const name of ['Search in conversation', 'Voice call', 'Video call', 'Info']) {
		await expect(page.getByRole('button', { name })).toBeDisabled();
	}
});
