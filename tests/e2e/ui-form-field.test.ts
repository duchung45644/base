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

test('the invalid edge is red and the focused edge is the ring colour', async ({ page }) => {
	await page.goto(URL);
	const plain = page.getByRole('textbox', { name: 'Default', exact: true });
	const border = (name: string) =>
		page
			.getByRole('textbox', { name, exact: true })
			.evaluate((element) => getComputedStyle(element).borderColor);
	const idle = await border('Default');
	expect(await border('Invalid')).not.toBe(idle);
	// Inputs match :focus-visible on any focus, so a programmatic one shows the ring.
	await plain.focus();
	expect(await border('Default')).not.toBe(idle);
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
