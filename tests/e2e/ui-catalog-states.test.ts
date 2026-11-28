import { expect, test, type Locator } from '@playwright/test';

// The shadcn parts style their states with short variants (data-checked:, data-horizontal:,
// data-open:…) that tokens.css maps onto bits-ui's data-state / data-orientation. These tests
// fail when that mapping is missing: the part renders, but its state never shows.
const background = (locator: Locator) =>
	locator.evaluate((element) => getComputedStyle(element).backgroundColor);

test('a switch changes colour when turned on', async ({ page }) => {
	await page.goto('/dev/ui/forms/switch');
	const toggle = page.getByRole('switch', { name: 'Off', exact: true });
	// HeroUI paints the track, a child of the switch button, from the button's aria-checked.
	const track = toggle.locator('[data-slot=switch-control]');
	const off = await background(track);
	await toggle.click();
	await expect(toggle).toHaveAttribute('aria-checked', 'true');
	expect(await background(track)).not.toBe(off);
});

test('separators have a size in both orientations', async ({ page }) => {
	await page.goto('/dev/ui/display/separator');
	const horizontal = page.locator('[data-slot=separator][data-orientation=horizontal]').first();
	const vertical = page.locator('[data-slot=separator][data-orientation=vertical]').first();
	expect((await horizontal.boundingBox())?.height).toBe(1);
	expect((await vertical.boundingBox())?.width).toBe(1);
});

test('success and error toasts each get their own colour', async ({ page }) => {
	await page.goto('/dev/ui/overlays/sonner');
	await page.getByRole('button', { name: 'Success', exact: true }).click();
	const success = page.locator('[data-sonner-toast][data-type=success]');
	await expect(success).toBeVisible();
	await page.getByRole('button', { name: 'Error', exact: true }).click();
	const error = page.locator('[data-sonner-toast][data-type=error]');
	await expect(error).toBeVisible();
	const [successBg, errorBg] = await Promise.all([background(success), background(error)]);
	expect(successBg).not.toBe(errorBg);
});

test('choosing a language changes the words in place, without reloading', async ({ page }) => {
	await page.goto('/dev/ui/foundations/language');
	await page.evaluate(() => ((window as unknown as { marker: boolean }).marker = true));
	await page.getByRole('main').getByRole('button', { name: 'VI', exact: true }).click();
	await expect(page.locator('html')).toHaveAttribute('lang', 'vi');
	await expect(page.getByRole('main').getByRole('definition').first()).toHaveText('Đóng');
	await page.getByRole('main').getByRole('button', { name: 'EN', exact: true }).click();
	await expect(page.getByRole('main').getByRole('definition').first()).toHaveText('Close');
	// Still the same document: a reload would have dropped the marker.
	expect(await page.evaluate(() => (window as unknown as { marker?: boolean }).marker)).toBe(true);
});
