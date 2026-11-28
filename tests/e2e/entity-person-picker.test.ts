import { expect, test, type Page } from '@playwright/test';

// PersonPicker: the members search of the fake backend behind a combobox, with avatars
// (initials by the app's one rule) and the caller marked and listed first.
const URL = '/dev/ui/entities/person-picker';

const dialog = (page: Page) => page.getByRole('dialog');

async function open(page: Page, name: string): Promise<void> {
	await page.goto(URL);
	await page.getByRole('combobox', { name, exact: true }).click();
	await expect(dialog(page).getByRole('option').first()).toBeVisible();
}

test('lists members from the API, the caller first and marked', async ({ page }) => {
	await open(page, 'Assignee');
	const options = dialog(page).getByRole('option');
	await expect(options).toHaveCount(6);
	await expect(options.first()).toContainText('Trần Minh Đức');
	await expect(options.first()).toContainText('Me · duc@acme.test');
});

test('searches by name without accents, and by email', async ({ page }) => {
	await open(page, 'Assignee');
	await page.keyboard.type('nguyen');
	await expect(dialog(page).getByRole('option')).toHaveCount(1);
	await expect(dialog(page).getByRole('option')).toContainText('Nguyễn Văn An');
	await page.getByRole('dialog').getByRole('combobox').fill('john@');
	await expect(dialog(page).getByRole('option')).toHaveCount(1);
	await expect(dialog(page).getByRole('option')).toContainText('John Smith');
});

test('rows show initials by the one rule for Vietnamese and Western names', async ({ page }) => {
	await open(page, 'Assignee');
	const initialsOf = (name: string) =>
		dialog(page)
			.getByRole('option', { name: new RegExp(name) })
			.locator('[data-slot="avatar-fallback"]');
	await expect(initialsOf('Nguyễn Văn An')).toHaveText('VA');
	await expect(initialsOf('Lê Hoa')).toHaveText('HL');
	await expect(initialsOf('John Smith')).toHaveText('JS');
	await expect(initialsOf('build-bot')).toHaveText('B');
});

test('Enter picks; the trigger shows the name and avatar; focus returns', async ({ page }) => {
	await open(page, 'Assignee');
	await page.keyboard.type('hoa');
	await expect(dialog(page).getByRole('option')).toHaveCount(1);
	await page.keyboard.press('Enter');
	const trigger = page.getByRole('combobox', { name: 'Assignee', exact: true });
	await expect(dialog(page)).toBeHidden();
	await expect(trigger).toContainText('Lê Hoa');
	await expect(trigger.locator('[data-slot="avatar-fallback"]')).toHaveText('HL');
	await expect(trigger).toBeFocused();
	await expect(page.getByTestId('single')).toContainText('value: user-3');
});

test('no match says so; a failed search says so', async ({ page }) => {
	await open(page, 'Assignee');
	await page.keyboard.type('nobody here');
	await expect(dialog(page).getByRole('status')).toHaveText('No one found');
	await page.getByRole('dialog').getByRole('combobox').fill('zzfail');
	await expect(dialog(page).getByRole('status')).toHaveText(
		'Could not search. Type again to retry.'
	);
});

test('several people become chips with avatars', async ({ page }) => {
	await open(page, 'Watchers');
	await dialog(page)
		.getByRole('option', { name: /John Smith/ })
		.click();
	await dialog(page)
		.getByRole('option', { name: /Lê Hoa/ })
		.click();
	await expect(page.getByTestId('multi')).toContainText('value: user-4, user-3');
	const chips = page.getByTestId('multi').locator('[data-slot="combobox-chip"]');
	await expect(chips.locator('span.truncate')).toHaveText(['John Smith', 'Lê Hoa']);
	await expect(chips.locator('[data-slot="avatar-fallback"]')).toHaveText(['JS', 'HL']);
});

test('a value chosen before any search shows its name at once', async ({ page }) => {
	await page.goto(URL);
	await expect(page.getByRole('combobox', { name: 'Owner' })).toContainText('Nguyễn Văn An');
});
