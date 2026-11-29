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
	await page.goto('/acme/tasks');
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

test('a server error is reported; an expected 404 and the token are not', async ({ page }) => {
	// The fake backend lives in the page's service worker, so read it from the page.
	// Only error events matter here; the SDK also sends session (release health) envelopes.
	const readEnvelopes = async () =>
		(
			await page.evaluate(
				async () => (await fetch('/__mock/sentry-events')).json() as Promise<string[]>
			)
		).filter((envelope) => envelope.includes('"type":"event"'));

	await taskBox(page, 'Locked task (update fails)').click();
	await expect(page.getByRole('alert')).toBeVisible();
	await page.waitForTimeout(500);
	expect(await readEnvelopes()).toHaveLength(0);

	await pick(page, 'Workspace', 'globex');
	await taskBox(page, 'Broken task (server error)').click();
	await expect(page.getByRole('alert')).toHaveText('Something went wrong. Please try again.');
	await expect.poll(async () => (await readEnvelopes()).length).toBe(1);

	const [envelope] = await readEnvelopes();
	expect(envelope).toContain('"environment":"e2e"');
	expect(envelope).toContain('INTERNAL');
	expect(envelope).toContain('"workspace":"globex"');
	expect(envelope).not.toMatch(/token=|Bearer|eyJ/);
});

test('two tabs stay in two workspaces at once', async ({ page, context }) => {
	const other = await context.newPage();
	await other.goto('/globex/tasks');
	await expect(tasks(other).getByText('Globex onboarding')).toBeVisible();
	await page.reload();
	await expect(tasks(page).getByText('Write the spike')).toBeVisible();
	await expect(page.getByText('Globex onboarding')).toHaveCount(0);
});

test('a workspace the user is not in shows not found', async ({ page }) => {
	await page.goto('/nowhere/tasks');
	await expect(page.getByRole('alert').first()).toHaveText(
		'This workspace was not found, or you do not have access to it.'
	);
});

test('a task the user may not change has its checkbox turned off', async ({ page }) => {
	await expect(taskBox(page, 'Read-only task')).toBeDisabled();
	await expect(taskBox(page, 'Write the spike')).toBeEnabled();
});
