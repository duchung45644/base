import { expect, test, type Page } from '@playwright/test';

const tasks = (page: Page) =>
	page.getByRole('region', { name: 'Tasks' }).or(page.locator('section').nth(0));
const calendar = (page: Page) => page.locator('section').nth(1);

test.beforeEach(async ({ page }) => {
	await page.goto('/');
	await expect(tasks(page).getByText('Write the spike')).toBeVisible();
});

test('a local change refreshes another feature through the event bus', async ({ page }) => {
	await expect(calendar(page).getByText('Write the spike')).toBeVisible();
	await tasks(page)
		.getByLabel(/Write the spike/)
		.check();
	// Calendar lists only open tasks, so it must refetch after task.updated.
	await expect(calendar(page).getByText('Write the spike')).toBeHidden();
});

test('a refused update rolls back the optimistic change and shows the error code', async ({
	page
}) => {
	const locked = tasks(page).getByLabel(/Locked task/);
	await locked.check();
	await expect(locked).not.toBeChecked();
	await expect(page.getByRole('alert')).toContainText('TASK_NOT_FOUND');
});

test('a change by someone else arrives through realtime alone', async ({ page }) => {
	await page.getByRole('button', { name: /someone else/ }).click();
	await expect(tasks(page).getByLabel(/Write the spike/)).toBeChecked();
	await expect(calendar(page).getByText('Write the spike')).toBeHidden();
});

test('switching workspace shows only the new workspace data', async ({ page }) => {
	await page.getByLabel('Workspace').selectOption('globex');
	await expect(tasks(page).getByText('Globex onboarding')).toBeVisible();
	await expect(page.getByText('Write the spike')).toHaveCount(0);
	await page.getByLabel('Workspace').selectOption('acme');
	await expect(tasks(page).getByText('Write the spike')).toBeVisible();
	await expect(page.getByText('Globex onboarding')).toHaveCount(0);
});

test('hide-done is screen state and needs no request', async ({ page }) => {
	await expect(tasks(page).getByText('Review the structure')).toBeVisible();
	await tasks(page).getByLabel('Hide done').check();
	await expect(tasks(page).getByText('Review the structure')).toBeHidden();
});
