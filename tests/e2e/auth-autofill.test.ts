import { expect, test } from '@playwright/test';

// When Chrome fills a saved login it paints the field light, and the design system hides that paint
// with a cover of --input-group-bg. HeroUI derives that variable once, at the theme root, so the
// sign-in surface (which has its own darker fill) must derive it again or the cover is the app's
// light colour: white boxes on a dark card with unreadable text. A real autofill cannot be
// triggered here, so the test reads the colour the cover would paint.
test('the cover that hides the browser autofill paint is the sign-in surface fill, not the root one', async ({
	page
}) => {
	await page.goto('/login');
	const identifier = page.getByLabel('Email / Username / Phone number');
	await expect(identifier).toBeVisible({ timeout: 30_000 });

	const colours = await identifier.evaluate((input) => {
		const style = getComputedStyle(input);
		return {
			cover: style.getPropertyValue('--input-group-bg').trim(),
			fill: style.getPropertyValue('--field-background').trim()
		};
	});
	expect(colours.cover).toBe(colours.fill);
});

test('the same holds while the pointer is over the field', async ({ page }) => {
	await page.goto('/login');
	const identifier = page.getByLabel('Email / Username / Phone number');
	await expect(identifier).toBeVisible({ timeout: 30_000 });
	await identifier.hover();

	const hoverCover = await identifier.evaluate((input) => {
		const group = input.closest('.input-group') ?? input;
		return getComputedStyle(group).getPropertyValue('--input-group-bg-hover').trim();
	});
	const hoverFill = await identifier.evaluate((input) =>
		getComputedStyle(input).getPropertyValue('--field-hover').trim()
	);
	const flat = (value: string) => value.replace(/\s+/g, ' ');
	expect(flat(hoverCover)).toBe(flat(hoverFill));
});
