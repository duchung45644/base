import { expect, test } from '@playwright/test';
import { TOAST_URL } from './catalogUrls.ts';

test.beforeEach(async ({ page }) => {
	await page.goto(TOAST_URL);
});

const demoList = (page: import('@playwright/test').Page) =>
	page.getByRole('list', { name: 'Undo demo tasks' });

test('delete is at once; Undo puts the item back in its place', async ({ page }) => {
	await demoList(page)
		.getByRole('listitem')
		.filter({ hasText: 'Review the hiring brief' })
		.getByRole('button', { name: 'Delete' })
		.click();
	await expect(demoList(page)).not.toContainText('Review the hiring brief');
	const toast = page.locator('[data-sonner-toast]', {
		hasText: 'Deleted “Review the hiring brief”'
	});
	await expect(toast).toBeVisible();

	await toast.getByRole('button', { name: 'Undo' }).click();
	await expect(demoList(page).getByRole('listitem')).toHaveText([
		'Plan Q1 roadmap Delete',
		'Review the hiring brief Delete',
		'Ship the invoice export Delete'
	]);
	await expect(toast).toBeHidden();
});

test('without Undo the toast goes after its time and the delete stays', async ({ page }) => {
	await page.clock.install();
	await demoList(page)
		.getByRole('listitem')
		.filter({ hasText: 'Plan Q1 roadmap' })
		.getByRole('button', { name: 'Delete' })
		.click();
	const toast = page.locator('[data-sonner-toast]', { hasText: 'Deleted “Plan Q1 roadmap”' });
	await expect(toast).toBeVisible();
	await page.clock.runFor(5000);
	await expect(toast).toBeVisible();
	await page.clock.runFor(4000);
	await expect(toast).toBeHidden();
	await expect(demoList(page)).not.toContainText('Plan Q1 roadmap');
});
