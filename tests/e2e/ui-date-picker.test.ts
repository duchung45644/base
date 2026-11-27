import { expect, test, type Page } from '@playwright/test';

// DatePicker follows the WAI-ARIA APG date picker dialog: a typed input in the app language's
// order, a button that opens a calendar focused on the chosen day, Esc back to the input.
const URL = '/dev/ui/forms/date-picker';

const dueDate = (page: Page) => page.getByRole('textbox', { name: 'Due date' });
const shownValue = (page: Page) => page.getByLabel('Playground value');
const playground = (page: Page) => page.getByRole('region', { name: 'Playground' });

test('English: typing month/day/year commits on Enter', async ({ page }) => {
	await page.goto(URL);
	await expect(dueDate(page)).toHaveValue('11/27/2026');
	await dueDate(page).fill('12/5/2026');
	await expect(shownValue(page)).toHaveText('2026-11-27');
	await dueDate(page).press('Enter');
	await expect(shownValue(page)).toHaveText('2026-12-05');
	await expect(dueDate(page)).toHaveValue('12/05/2026');
});

test('Vietnamese: the same field reads day/month/year whatever the browser language', async ({
	page
}) => {
	await page.goto(URL);
	await page.getByRole('group', { name: 'Language' }).getByRole('button', { name: 'VI' }).click();
	await expect(dueDate(page)).toHaveValue('27/11/2026');
	await expect(dueDate(page)).toHaveAttribute('placeholder', 'dd/mm/yyyy');
	await dueDate(page).fill('05/12/2026');
	await dueDate(page).blur();
	await expect(shownValue(page)).toHaveText('2026-12-05');
	await expect(playground(page).getByRole('button', { name: 'Chọn ngày' })).toBeVisible();
});

test('text that is not a date is kept, marked and explained; Esc puts the value back', async ({
	page
}) => {
	await page.goto(URL);
	await dueDate(page).fill('31/31/2026');
	await dueDate(page).press('Enter');
	await expect(dueDate(page)).toHaveAttribute('aria-invalid', 'true');
	await expect(dueDate(page)).toHaveAccessibleDescription(
		'Within the sprint. Enter a date as mm/dd/yyyy'
	);
	await expect(dueDate(page)).toHaveValue('31/31/2026');
	await dueDate(page).press('Escape');
	await expect(dueDate(page)).toHaveValue('11/27/2026');
	await expect(dueDate(page)).not.toHaveAttribute('aria-invalid');
});

test('a typed date outside min / max is refused with the bound in the message', async ({
	page
}) => {
	await page.goto(URL);
	await dueDate(page).fill('01/15/2027');
	await dueDate(page).press('Enter');
	await expect(playground(page).getByText('Pick 12/31/2026 or earlier')).toBeVisible();
	await expect(shownValue(page)).toHaveText('2026-11-27');
});

test('the calendar opens on the chosen day and the keyboard picks another', async ({ page }) => {
	await page.goto(URL);
	await playground(page).getByRole('button', { name: 'Choose date' }).click();
	const dialog = page.getByRole('dialog');
	await expect(dialog.locator('[data-bits-day]:focus')).toHaveText('27');
	// November 1 is the min: the previous month is out of reach.
	await expect(dialog.getByRole('button', { name: 'Previous month' })).toBeDisabled();
	await page.keyboard.press('ArrowRight');
	await page.keyboard.press('Enter');
	await expect(dialog).toBeHidden();
	await expect(shownValue(page)).toHaveText('2026-11-28');
	await expect(dueDate(page)).toBeFocused();
});

test('Alt+ArrowDown opens the calendar and Esc returns to the input', async ({ page }) => {
	await page.goto(URL);
	await dueDate(page).focus();
	await page.keyboard.press('Alt+ArrowDown');
	await expect(page.getByRole('dialog')).toBeVisible();
	await page.keyboard.press('Escape');
	await expect(page.getByRole('dialog')).toBeHidden();
	await expect(dueDate(page)).toBeFocused();
});

test('the clear button empties the field and keeps focus in it', async ({ page }) => {
	await page.goto(URL);
	await playground(page).getByRole('button', { name: 'Clear date' }).click();
	await expect(shownValue(page)).toHaveText('null');
	await expect(dueDate(page)).toHaveValue('');
	await expect(dueDate(page)).toBeFocused();
	await expect(playground(page).getByRole('button', { name: 'Clear date' })).toHaveCount(0);
});

test('a disabled picker can be neither typed in nor opened', async ({ page }) => {
	await page.goto(URL);
	const field = page.getByRole('textbox', { name: 'Disabled', exact: true });
	await expect(field).toBeDisabled();
	const box = page.locator('[data-slot=date-picker]', { has: field });
	await expect(box.getByRole('button', { name: 'Choose date' })).toBeDisabled();
});

test('a range: typed ends, a picked range, and an end before the start refused', async ({
	page
}) => {
	await page.goto(URL);
	const sprint = page.getByRole('group', { name: 'Sprint' });
	const from = sprint.getByRole('textbox', { name: 'From' });
	const to = sprint.getByRole('textbox', { name: 'To' });
	await expect(from).toHaveValue('11/24/2026');
	await to.fill('11/20/2026');
	await to.press('Enter');
	await expect(to).toHaveAttribute('aria-invalid', 'true');
	await expect(page.getByText('Pick 11/24/2026 or later')).toBeVisible();
	await to.press('Escape');

	await sprint.getByRole('button', { name: 'Choose date' }).click();
	const dialog = page.getByRole('dialog');
	await dialog
		.locator('[data-bits-day]:not([data-outside-month])', { hasText: /^2$/ })
		.first()
		.click();
	await dialog
		.locator('[data-bits-day]:not([data-outside-month])', { hasText: /^9$/ })
		.first()
		.click();
	await expect(dialog).toBeHidden();
	await expect(from).toHaveValue('11/02/2026');
	await expect(to).toHaveValue('11/09/2026');
});
