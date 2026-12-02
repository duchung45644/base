import { expect, test } from '@playwright/test';

// The profile screen's theme choice sets the `.dark` class on <html> (mode-watcher). English locale.
test.beforeEach(async ({ page }) => {
	// /account is opened from the account menu: a direct load has no workspace for the sidebar yet.
	await page.goto('/acme/chat');
	await page.getByRole('button', { name: /^Account / }).click();
	await page.getByRole('menuitem', { name: 'Profile' }).click();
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
