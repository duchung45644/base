import { expect, test } from '@playwright/test';

// The catalog's theme picker lists every file in packages/ui/src/themes and applies one as
// data-ui-theme on <html>, so each component page can be compared across themes.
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
	await expect(html).toHaveAttribute('data-ui-theme', 'claude');
	await expect.poll(primary).not.toBe(before);

	await picker.click();
	await page.getByRole('option', { name: 'Default' }).click();
	await expect(html).not.toHaveAttribute('data-ui-theme');
	await expect.poll(primary).toBe(before);
});

test('the side-by-side page frames every theme, overlays included', async ({ page }) => {
	await page.goto('/dev/ui/foundations/themes');
	await expect(page.getByTestId('theme-grid').locator('iframe')).toHaveCount(8);
	const claude = page.frameLocator('iframe[title="Claude"]');
	const twitter = page.frameLocator('iframe[title="Twitter"]');
	const saveColour = (frame: typeof claude) =>
		frame
			.getByRole('button', { name: 'Save' })
			.evaluate((b) => getComputedStyle(b).backgroundColor);
	await expect(claude.getByRole('button', { name: 'Save' })).toBeVisible({ timeout: 15_000 });
	await expect(twitter.getByRole('button', { name: 'Save' })).toBeVisible({ timeout: 15_000 });
	expect(await saveColour(claude)).not.toBe(await saveColour(twitter));

	// A menu opens in a portal on <body>; inside the frame it still carries the frame's theme.
	await claude.getByRole('button', { name: 'Menu' }).click();
	const menu = claude.getByRole('menu');
	await expect(menu).toBeVisible();
	const popover = await claude
		.locator('html')
		.evaluate((html) => getComputedStyle(html).getPropertyValue('--popover').trim());
	const menuBackground = await menu.evaluate((m) => getComputedStyle(m).backgroundColor);
	expect(menuBackground.replace(/\s+/g, ' ')).toContain(
		popover.replace(/^oklch\(|\)$/g, '').split(' ')[0]
	);
});
