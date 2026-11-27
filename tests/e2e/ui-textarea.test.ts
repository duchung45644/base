import { expect, test } from '@playwright/test';

const URL = '/dev/ui/forms/textarea';
const height = async (locator: import('@playwright/test').Locator) =>
	(await locator.boundingBox())?.height ?? 0;

test('an auto-grow textarea grows with each line and shrinks back', async ({ page }) => {
	await page.goto(URL);
	const box = page.getByRole('textbox', { name: 'Auto-grow', exact: true });
	const start = await height(box);
	await box.fill('one\ntwo\nthree\nfour\nfive');
	const grown = await height(box);
	expect(grown).toBeGreaterThan(start + 30);
	// Grown to the text: nothing left to scroll.
	expect(await box.evaluate((element) => element.scrollHeight - element.clientHeight)).toBe(0);
	await box.fill('one');
	expect(await height(box)).toBeLessThan(grown);
});

test('maxRows stops the growth and the rest scrolls', async ({ page }) => {
	await page.goto(URL);
	const box = page.getByRole('textbox', { name: 'Auto-grow up to 4 rows' });
	const capped = await height(box);
	await box.fill(`${await box.inputValue()}\nmore\nand more`);
	expect(await height(box)).toBe(capped);
	expect(await box.evaluate((element) => element.scrollHeight > element.clientHeight)).toBe(true);
});

test('a fixed textarea keeps its height and scrolls', async ({ page }) => {
	await page.goto(URL);
	const box = page.getByRole('textbox', { name: 'Long text, fixed height' });
	expect(await box.evaluate((element) => element.scrollHeight > element.clientHeight)).toBe(true);
});

test('states: invalid is described, disabled cannot be typed in', async ({ page }) => {
	await page.goto(URL);
	const invalid = page.getByRole('textbox', { name: 'Invalid', exact: true });
	await expect(invalid).toHaveAttribute('aria-invalid', 'true');
	await expect(invalid).toHaveAccessibleDescription('A reason is required.');
	await expect(page.getByRole('textbox', { name: 'Disabled', exact: true })).toBeDisabled();
});
