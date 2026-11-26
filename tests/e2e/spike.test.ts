import { expect, test, type Page } from '@playwright/test';

const card = (page: Page, title: string) =>
	page.locator('[data-slot=card]').filter({ has: page.getByText(title, { exact: true }) });
const tasks = (page: Page) => card(page, 'Tasks');
const calendar = (page: Page) => card(page, 'Calendar');
const taskBox = (page: Page, title: string) =>
	page.getByRole('checkbox', { name: `Mark done: ${title}` });

async function pick(page: Page, trigger: string, option: string): Promise<void> {
	await page.getByRole('combobox', { name: trigger }).click();
	await page.getByRole('option', { name: option }).click();
}

test.beforeEach(async ({ page }) => {
	await page.goto('/');
	await expect(tasks(page).getByText('Write the spike')).toBeVisible();
});

test('a local change refreshes another feature through the event bus', async ({ page }) => {
	await expect(calendar(page).getByText(/Write the spike/)).toBeVisible();
	await taskBox(page, 'Write the spike').click();
	// Calendar lists only open tasks, so it must refetch after task.updated.
	await expect(calendar(page).getByText(/Write the spike/)).toBeHidden();
});

test('a refused update rolls back and shows the message in the user language', async ({ page }) => {
	const locked = taskBox(page, 'Locked task (update fails)');
	await locked.click();
	await expect(locked).not.toBeChecked();
	await expect(page.getByRole('alert')).toHaveText(
		'This task was not found; it may have been deleted.'
	);
});

test('a change by someone else arrives through realtime alone', async ({ page }) => {
	await page.getByRole('button', { name: /someone else/ }).click();
	await expect(taskBox(page, 'Write the spike')).toBeChecked();
	await expect(calendar(page).getByText(/Write the spike/)).toBeHidden();
});

test('switching workspace shows only the new workspace data', async ({ page }) => {
	await pick(page, 'Workspace', 'globex');
	await expect(tasks(page).getByText('Globex onboarding')).toBeVisible();
	await expect(page.getByText('Write the spike')).toHaveCount(0);
	await pick(page, 'Workspace', 'acme');
	await expect(tasks(page).getByText('Write the spike')).toBeVisible();
	await expect(page.getByText('Globex onboarding')).toHaveCount(0);
});

test('hide-done is screen state and needs no request', async ({ page }) => {
	await expect(tasks(page).getByText('Review the structure')).toBeVisible();
	await page.getByRole('checkbox', { name: 'Hide done' }).click();
	await expect(tasks(page).getByText('Review the structure')).toBeHidden();
});

test('choosing Vietnamese translates the app and survives a reload', async ({ page }) => {
	await pick(page, 'Language', 'Tiếng Việt');
	await expect(card(page, 'Công việc')).toBeVisible();
	await expect(page.getByRole('checkbox', { name: 'Ẩn việc đã xong' })).toBeVisible();
	await page.reload();
	await expect(card(page, 'Công việc')).toBeVisible();
});
