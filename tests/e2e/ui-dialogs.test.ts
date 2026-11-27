import { expect, test } from '@playwright/test';
import { DIALOGS_URL } from './catalogUrls.ts';

test.beforeEach(async ({ page }) => {
	await page.goto(DIALOGS_URL);
});

test('confirm resolves true on confirm, false on cancel and on Esc', async ({ page }) => {
	const answer = page.getByTestId('confirm-answer');
	const dialog = page.getByRole('alertdialog');

	await page.getByRole('button', { name: 'Delete…' }).click();
	await expect(dialog).toContainText('Delete this task?');
	await dialog.getByRole('button', { name: 'Delete' }).click();
	await expect(answer).toHaveText('confirmed');
	await expect(dialog).toBeHidden();

	await page.getByRole('button', { name: 'Delete…' }).click();
	await dialog.getByRole('button', { name: 'Cancel' }).click();
	await expect(answer).toHaveText('cancelled');

	await page.getByRole('button', { name: 'Delete…' }).click();
	await expect(dialog).toBeVisible();
	await page.keyboard.press('Escape');
	await expect(dialog).toBeHidden();
	await expect(answer).toHaveText('cancelled');
});

test('a form dialog without changes closes at once', async ({ page }) => {
	await page.getByRole('button', { name: 'Rename…' }).click();
	const form = page.getByRole('dialog', { name: 'Rename' });
	await expect(form).toBeVisible();
	await page.keyboard.press('Escape');
	await expect(form).toBeHidden();
	await expect(page.getByRole('alertdialog')).toBeHidden();
});

test('closing a form with unsaved changes asks first, whichever way out', async ({ page }) => {
	await page.getByRole('button', { name: 'Rename…' }).click();
	const form = page.getByRole('dialog', { name: 'Rename' });
	await form.getByLabel('Name').fill('Draft title');

	// Esc → asked → keep editing: the text is still there.
	await page.keyboard.press('Escape');
	const ask = page.getByRole('alertdialog');
	await expect(ask).toContainText('Discard changes?');
	await ask.getByRole('button', { name: 'Keep editing' }).click();
	await expect(form.getByLabel('Name')).toHaveValue('Draft title');

	// The × button → asked → discard: closed, nothing saved.
	await form.getByRole('button', { name: 'Close' }).click();
	await ask.getByRole('button', { name: 'Discard' }).click();
	await expect(form).toBeHidden();
	await expect(page.getByTestId('form-saved')).toHaveText('—');
});

test('Enter submits the form; it closes after saving', async ({ page }) => {
	await page.getByRole('button', { name: 'Rename…' }).click();
	const form = page.getByRole('dialog', { name: 'Rename' });
	await form.getByLabel('Name').fill('Quarterly plan');
	await form.getByLabel('Name').press('Enter');
	await expect(form).toBeHidden();
	await expect(page.getByTestId('form-saved')).toHaveText('Quarterly plan');
	await expect(page.getByText('Saved “Quarterly plan”')).toBeVisible();
});
