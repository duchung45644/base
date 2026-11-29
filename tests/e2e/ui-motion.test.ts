import { expect, test, type Locator, type Page } from '@playwright/test';

const DIALOG_URL = '/dev/ui/overlays/dialog';

async function openDialog(page: Page): Promise<Locator> {
	await page.goto(DIALOG_URL);
	await page.getByRole('button', { name: 'Open dialog' }).click();
	const dialog = page.getByRole('dialog', { name: 'Edit profile' });
	await expect(dialog).toBeVisible();
	return dialog;
}

const animationSeconds = (dialog: Locator) =>
	dialog.evaluate((node) => Number.parseFloat(getComputedStyle(node).animationDuration));

test.describe('dialog motion', () => {
	test.use({ reducedMotion: 'reduce' });

	test('is off when the user asks for less', async ({ page }) => {
		const dialog = await openDialog(page);
		expect(await animationSeconds(dialog)).toBeLessThanOrEqual(0.0001);
	});
});

test('the dialog enters on the panel duration', async ({ page }) => {
	const dialog = await openDialog(page);
	expect(await animationSeconds(dialog)).toBeCloseTo(0.2, 5);
});
