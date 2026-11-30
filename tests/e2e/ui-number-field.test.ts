import { expect, test } from '@playwright/test';

// NumberField behaves as React Aria's (HeroUI's base): a spinbutton that steps with the arrow
// and page keys, jumps with Home / End, stays inside min and max, and puts back text that is
// not a number when it loses focus.
const URL = '/dev/ui/fields/number-field';

test('arrow and page keys step; Home and End jump to the bounds', async ({ page }) => {
	await page.goto(URL);
	const field = page.getByRole('spinbutton', { name: 'Estimate (hours)' });
	await field.focus();
	await page.keyboard.press('ArrowUp');
	await expect(field).toHaveValue('4.5');
	await page.keyboard.press('ArrowDown');
	await page.keyboard.press('ArrowDown');
	await expect(field).toHaveValue('3.5');
	await page.keyboard.press('PageUp');
	await expect(field).toHaveValue('8.5');
	await page.keyboard.press('End');
	await expect(field).toHaveValue('40');
	await expect(field).toHaveAttribute('aria-valuenow', '40');
	await page.keyboard.press('Home');
	await expect(field).toHaveValue('0');
});

test('the buttons step and stop at the bounds', async ({ page }) => {
	await page.goto(URL);
	const field = page.getByRole('spinbutton', { name: 'Progress (%)' });
	const example = page.locator('section, div').filter({ has: field }).last();
	const increase = example.getByRole('button', { name: 'Increase' });
	await increase.click();
	await expect(field).toHaveValue('40');
	await field.fill('100');
	await field.blur();
	await expect(increase).toBeDisabled();
});

test('typed text is clamped on blur, and text that is not a number is put back', async ({
	page
}) => {
	await page.goto(URL);
	const field = page.getByRole('spinbutton', { name: 'Estimate (hours)' });
	await field.fill('99');
	await field.blur();
	await expect(field).toHaveValue('40');
	await field.fill('abc');
	await field.blur();
	await expect(field).toHaveValue('40');
	await field.fill('2,5');
	await field.press('Enter');
	await expect(field).toHaveValue('2.5');
	await expect(page.getByText('Value: 2.5')).toBeVisible();
});
