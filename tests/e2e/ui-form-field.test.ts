import { expect, test } from '@playwright/test';

// FormField wires label, description and error to its control; a screen reader hears all three.
const URL = '/dev/ui/forms/form-field';

test('the label names the control and a click on it focuses the control', async ({ page }) => {
	await page.goto(URL);
	const field = page.getByRole('textbox', { name: 'Default', exact: true });
	await page.getByRole('main').getByText('Default', { exact: true }).click();
	await expect(field).toBeFocused();
});

test('description and error are read out with the control', async ({ page }) => {
	await page.goto(URL);
	const field = page.getByRole('textbox', { name: 'Invalid', exact: true });
	await expect(field).toHaveAttribute('aria-invalid', 'true');
	await expect(field).toHaveAccessibleDescription(
		'At least 3 characters. This name is already used.'
	);
	const plain = page.getByRole('textbox', { name: 'Default', exact: true });
	await expect(plain).not.toHaveAttribute('aria-invalid');
	await expect(plain).not.toHaveAttribute('aria-describedby');
});

test('a required field says so to assistive technology, not only with the star', async ({
	page
}) => {
	await page.goto(URL);
	const field = page.getByRole('textbox', { name: 'Required', exact: true });
	await expect(field).toHaveAttribute('aria-required', 'true');
});

test('the invalid field is outlined in danger and the focused one gets the focus ring', async ({
	page
}) => {
	await page.goto(URL);
	// HeroUI's fields are borderless: invalid is a 1px outline (data-invalid, bridged from
	// aria-invalid), focus a 2px ring drawn as a box-shadow.
	const style = (name: string) =>
		page.getByRole('textbox', { name, exact: true }).evaluate((element) => {
			const computed = getComputedStyle(element);
			return { outline: computed.outlineStyle, shadow: computed.boxShadow };
		});
	expect((await style('Default')).outline).toBe('none');
	expect((await style('Invalid')).outline).toBe('solid');
	const idle = (await style('Default')).shadow;
	await page.getByRole('textbox', { name: 'Default', exact: true }).focus();
	expect((await style('Default')).shadow).not.toBe(idle);
});

test('an error appears after leaving an empty required field', async ({ page }) => {
	await page.goto(URL);
	const field = page.getByRole('textbox', { name: 'Project name' });
	await field.focus();
	await field.blur();
	await expect(field).toHaveAttribute('aria-invalid', 'true');
	await expect(field).toHaveAccessibleDescription('Enter a name.');
	await field.fill('Launch');
	await expect(field).not.toHaveAttribute('aria-invalid');
});
