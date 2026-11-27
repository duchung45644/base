import { expect, test, type Page } from '@playwright/test';

// Combobox: a trigger (role combobox) opens a searchable list; arrows move, Enter picks, Esc
// closes and focus goes back to the trigger.
const URL = '/dev/ui/forms/combobox';

const playground = (page: Page) => page.getByRole('region', { name: 'Playground' });
const shownValue = (page: Page) => page.getByLabel('Playground value');
const search = (page: Page) => page.getByRole('dialog').getByRole('combobox');

test('the trigger is named by its label and opens with ArrowDown', async ({ page }) => {
	await page.goto(URL);
	const trigger = page.getByRole('combobox', { name: 'Assignee', exact: true });
	await expect(trigger).toHaveAttribute('aria-expanded', 'false');
	await trigger.focus();
	await page.keyboard.press('ArrowDown');
	await expect(trigger).toHaveAttribute('aria-expanded', 'true');
	await expect(search(page)).toBeFocused();
});

test('typing filters without accents; arrows and Enter pick; focus returns', async ({ page }) => {
	await page.goto(URL);
	const trigger = page.getByRole('combobox', { name: 'Assignee', exact: true });
	await trigger.click();
	await page.keyboard.type('duc');
	const options = page.getByRole('dialog').getByRole('option');
	await expect(options).toHaveCount(1);
	await expect(options.first()).toContainText('Hoàng Minh Đức');
	await page.keyboard.press('Enter');
	await expect(page.getByRole('dialog')).toBeHidden();
	await expect(shownValue(page)).toHaveText('u5');
	await expect(trigger).toHaveText('Hoàng Minh Đức');
	await expect(trigger).toBeFocused();
});

test('no match shows the empty state; Esc closes without a change', async ({ page }) => {
	await page.goto(URL);
	await page.getByRole('combobox', { name: 'Assignee', exact: true }).click();
	await page.keyboard.type('zzz');
	await expect(page.getByRole('dialog').getByRole('status')).toHaveText('No results');
	await page.keyboard.press('Escape');
	await expect(page.getByRole('dialog')).toBeHidden();
	await expect(shownValue(page)).toHaveText('null');
});

test('multi-select: the list stays open, chips show, Backspace drops the last', async ({
	page
}) => {
	await page.goto(URL);
	await playground(page).getByRole('switch', { name: 'multiple' }).click();
	const trigger = page.getByRole('combobox', { name: 'Labels' });
	await trigger.click();
	const dialog = page.getByRole('dialog');
	await dialog.getByRole('option', { name: 'Feature' }).click();
	await dialog.getByRole('option', { name: 'Design' }).click();
	await expect(dialog).toBeVisible();
	await expect(shownValue(page)).toHaveText('bug, feature, design');
	await expect(dialog.getByRole('option', { name: 'Archived' })).toHaveAttribute(
		'aria-disabled',
		'true'
	);
	await dialog.getByRole('option', { name: 'Bug' }).click();
	await expect(shownValue(page)).toHaveText('feature, design');
	await search(page).press('Backspace');
	await expect(shownValue(page)).toHaveText('feature');
	await page.keyboard.press('Escape');
	await expect(trigger.locator('[data-slot=combobox-chip]')).toHaveText(['Feature']);
});

test('the clear button empties the value', async ({ page }) => {
	await page.goto(URL);
	await page.getByRole('combobox', { name: 'Assignee', exact: true }).click();
	await page
		.getByRole('dialog')
		.getByRole('option', { name: /Trần Thị Bình/ })
		.click();
	await playground(page).getByRole('button', { name: 'Clear selection' }).click();
	await expect(shownValue(page)).toHaveText('null');
});

test('async search: loading, results, and a failure that says so', async ({ page }) => {
	await page.goto(URL);
	const trigger = page.getByRole('combobox', { name: 'Assignee (server search)' });
	await trigger.click();
	const dialog = page.getByRole('dialog');
	await expect(dialog.getByRole('status')).toHaveText('Loading…');
	await expect(dialog.getByRole('option')).toHaveCount(10);
	await page.keyboard.type('Linh');
	await expect(dialog.getByRole('option')).toHaveCount(1);
	await page.keyboard.press('Enter');
	await expect(dialog).toBeHidden();
	await expect(trigger).toHaveText('Đỗ Mai Linh');

	await playground(page).getByRole('switch', { name: 'async search fails' }).click();
	await trigger.click();
	await expect(dialog.getByRole('status')).toHaveText('Could not search. Type again to retry.');
});

test('states: invalid and required on the trigger, disabled cannot open', async ({ page }) => {
	await page.goto(URL);
	await expect(page.getByRole('combobox', { name: 'Invalid' })).toHaveAttribute(
		'aria-invalid',
		'true'
	);
	await expect(page.getByRole('combobox', { name: 'Reviewer' })).toHaveAttribute(
		'aria-required',
		'true'
	);
	await expect(page.getByRole('combobox', { name: 'Disabled' })).toBeDisabled();
});
