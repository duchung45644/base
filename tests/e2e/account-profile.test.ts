import { expect, test } from '@playwright/test';

// The profile screen's theme choice sets the `.dark` class on <html> (mode-watcher). English locale.
test.beforeEach(async ({ page }) => {
	await page.goto('/account');
	// Cold server: the first visit compiles the account routes.
	await expect(page.getByRole('heading', { name: 'Personal information' })).toBeVisible({
		timeout: 30_000
	});
});

test('choosing Dark then Light switches the display mode', async ({ page }) => {
	const theme = page.getByRole('group', { name: 'Display mode' });
	await theme.getByRole('button', { name: 'Dark' }).click();
	await expect(page.locator('html')).toHaveClass(/dark/);
	await expect(theme.getByRole('button', { name: 'Dark' })).toHaveAttribute('aria-pressed', 'true');

	await theme.getByRole('button', { name: 'Light' }).click();
	await expect(page.locator('html')).not.toHaveClass(/dark/);
	await expect(theme.getByRole('button', { name: 'Light' })).toHaveAttribute(
		'aria-pressed',
		'true'
	);
});

test('choosing a colour theme sets data-ui-theme and the choice shows in the picker', async ({
	page
}) => {
	await expect(page.locator('html')).toHaveAttribute('data-ui-theme', 'eiol');
	await page.getByRole('combobox', { name: 'Colour theme' }).click();
	await page.getByRole('option', { name: 'Vercel' }).click();
	await expect(page.locator('html')).toHaveAttribute('data-ui-theme', 'vercel');
	await expect(page.getByRole('combobox', { name: 'Colour theme' })).toHaveText('Vercel');
});

test('opening /account directly (reload) shows the screen with the sidebar linked to a workspace', async ({
	page
}) => {
	await page.goto('/account');
	await expect(page.getByRole('heading', { name: 'Personal information' })).toBeVisible({
		timeout: 30_000
	});
	await expect(page.getByRole('link', { name: 'Chat' }).first()).toHaveAttribute(
		'href',
		/^\/[^/]+\/chat$/
	);
});
