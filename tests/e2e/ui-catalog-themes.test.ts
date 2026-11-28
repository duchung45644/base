import { expect, test } from '@playwright/test';

// The catalog's theme picker lists every file in packages/ui/src/themes and applies one as
// data-theme on <html>, so each component page can be compared across themes.
test('picking a theme applies it to the page; Default removes it', async ({ page }) => {
	await page.goto('/dev/ui/forms/button');
	const picker = page.getByRole('combobox', { name: 'Colour theme' });
	const html = page.locator('html');
	const primary = () =>
		page.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue('--primary'));
	// Read once the stylesheet is in: before that the token is empty.
	await expect.poll(primary).not.toBe('');
	const before = await primary();

	await picker.click();
	await page.getByRole('option', { name: 'Claude' }).click();
	await expect(html).toHaveAttribute('data-theme', 'claude');
	await expect.poll(primary).not.toBe(before);

	await picker.click();
	await page.getByRole('option', { name: 'Default' }).click();
	await expect(html).not.toHaveAttribute('data-theme');
	await expect.poll(primary).toBe(before);
});
