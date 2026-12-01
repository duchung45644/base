import { expect, test, type Page } from '@playwright/test';

// The sign-up form in the old app's shape, against the mock backend. English locale.
// Mock rules (src/mocks/auth.ts): usernames "demo" and "admin" are taken; a strong password has
// 8-64 characters with upper case, lower case, a digit and a special character.
const submit = (page: Page) => page.getByRole('button', { name: 'Sign up free' });

async function fillForm(page: Page, overrides: { username?: string; password?: string } = {}) {
	const password = overrides.password ?? 'Password1!';
	await page.getByLabel('Last name').fill('Smith');
	await page.getByLabel('First name').fill('Alex');
	await page.getByLabel('Username').fill(overrides.username ?? 'alex.smith');
	await page.getByLabel(/^Email/).fill('alex@example.com');
	await page.getByLabel(/^Password/).fill(password);
	await page.getByLabel('Confirm password').fill(password);
}

test.beforeEach(async ({ page }) => {
	await page.goto('/signup');
	// Cold server: the first visit compiles the auth routes.
	await expect(page.getByLabel('Last name')).toBeVisible({ timeout: 30_000 });
});

test('the form shows the old fields, the free-token banner and a greyed button', async ({
	page
}) => {
	await expect(page.getByText('100,000 free AI tokens')).toBeVisible();
	await expect(page.getByLabel('Phone number')).toBeVisible();
	await expect(submit(page)).toBeDisabled();
});

test('the button wakes up once every required field is filled and the passwords match', async ({
	page
}) => {
	await fillForm(page);
	await expect(submit(page)).toBeEnabled();
});

test('a confirmation that differs is called out and keeps the button off', async ({ page }) => {
	await fillForm(page);
	await page.getByLabel('Confirm password').fill('Password1?');
	await expect(page.getByText('The passwords do not match')).toBeVisible();
	await expect(submit(page)).toBeDisabled();
});

test('a weak password is refused with the rule', async ({ page }) => {
	await fillForm(page, { password: 'password' });
	await submit(page).click();
	await expect(page.getByText(/8-64 characters with an uppercase letter/).last()).toBeVisible();
	await expect(page).toHaveURL(/\/signup/);
});

test('a taken username is reported on the username field', async ({ page }) => {
	await fillForm(page, { username: 'demo' });
	await submit(page).click();
	await expect(page.getByText('This username is taken')).toBeVisible();
});

test('a valid sign-up asks to check the inbox', async ({ page }) => {
	await fillForm(page);
	await submit(page).click();
	await expect(page.getByText('Check your inbox to verify your email')).toBeVisible();
});
