import { expect, test } from '@playwright/test';

test.beforeEach(async ({ page }) => {
	await page.goto('/acme/tasks');
	await expect(page.getByRole('link', { name: 'Write the spike' })).toBeVisible();
});

test('a task opens as a peek over the list, in the URL, and Escape closes it', async ({ page }) => {
	await page.getByRole('link', { name: 'Write the spike' }).click();
	const peek = page.getByRole('dialog', { name: 'Write the spike' });
	await expect(peek).toBeVisible();
	await expect(page).toHaveURL(/\/acme\/tasks\?task=ACME-1$/);
	await expect(peek.getByText('To do')).toBeVisible();
	await expect(peek.getByText('ACME-1')).toBeVisible();
	await page.keyboard.press('Escape');
	await expect(peek).toBeHidden();
	await expect(page).toHaveURL(/\/acme\/tasks$/);
});

test('Back closes the peek and a shared link opens it', async ({ page }) => {
	await page.getByRole('link', { name: 'Review the structure' }).click();
	await expect(page.getByRole('dialog', { name: 'Review the structure' })).toBeVisible();
	await page.goBack();
	await expect(page.getByRole('dialog')).toBeHidden();

	await page.goto('/acme/tasks?task=ACME-2');
	await expect(page.getByRole('dialog', { name: 'Review the structure' })).toBeVisible();
	await expect(page.getByRole('dialog').getByText('Done', { exact: true })).toBeVisible();
});

test('the peek leads to the full page, which stands on its own', async ({ page }) => {
	await page.getByRole('link', { name: 'Write the spike' }).click();
	await page.getByRole('link', { name: 'Open full page' }).click();
	await expect(page).toHaveURL(/\/acme\/tasks\/ACME-1$/);
	await expect(page.getByRole('heading', { level: 1, name: 'Write the spike' })).toBeVisible();
	await expect(page.getByText('11/27/2026')).toBeVisible();
});

test('an unknown key says the task was not found', async ({ page }) => {
	await page.goto('/acme/tasks/ACME-999');
	await expect(page.getByRole('alert')).toHaveText(
		'This task was not found; it may have been deleted.'
	);
});
