import { expect, test } from '@playwright/test';

// WAI-ARIA APG radio group: one tab stop, arrows move and select, disabled options are skipped.
const URL = '/dev/ui/forms/radio-group';

test('the group is named by its field label and only the checked option is a tab stop', async ({
	page
}) => {
	await page.goto(URL);
	const group = page.getByRole('radiogroup', { name: 'Priority' });
	await expect(group).toHaveAttribute('aria-required', 'true');
	await expect(group.getByRole('radio', { name: 'Medium', exact: true })).toHaveAttribute(
		'tabindex',
		'0'
	);
	await expect(group.getByRole('radio', { name: 'Low', exact: true })).toHaveAttribute(
		'tabindex',
		'-1'
	);
});

test('arrow keys move the choice and skip a disabled option', async ({ page }) => {
	await page.goto(URL);
	const medium = page.getByRole('radio', { name: 'Medium', exact: true });
	await medium.focus();
	await page.keyboard.press('ArrowDown');
	const high = page.getByRole('radio', { name: 'High', exact: true });
	await expect(high).toBeFocused();
	await expect(high).toBeChecked();
	// Urgent is disabled: the next arrow wraps to the first option.
	await page.keyboard.press('ArrowDown');
	await expect(page.getByRole('radio', { name: 'Low', exact: true })).toBeChecked();
	await page.keyboard.press('ArrowUp');
	await expect(high).toBeChecked();
});

test('clicking a label selects its option', async ({ page }) => {
	await page.goto(URL);
	await page.getByText('Only me', { exact: true }).click();
	await expect(page.getByRole('radio', { name: 'Only me' })).toBeChecked();
});

test('an invalid group is described by its error; a disabled one cannot change', async ({
	page
}) => {
	await page.goto(URL);
	const invalid = page.getByRole('radiogroup', { name: 'Invalid' });
	await expect(invalid).toHaveAttribute('aria-invalid', 'true');
	await expect(invalid).toHaveAccessibleDescription('Choose one.');
	await expect(page.getByRole('radio', { name: 'Weekly' })).toBeDisabled();
});
