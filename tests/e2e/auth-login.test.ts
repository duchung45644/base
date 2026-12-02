import { expect, test } from '@playwright/test';

// The sign-in page in the old app's layout, against the mock backend. English locale.
// Demo account: demo@eiol.dev / demo / 0900000000 (sent as +84900000000, the way the server stores
// it), password password123 (src/mocks/auth.ts).
const identifier = (page: import('@playwright/test').Page) =>
	page.getByLabel('Email / Username / Phone number');

test.beforeEach(async ({ page }) => {
	await page.goto('/login');
	// Cold server: the first visit compiles the auth routes.
	await expect(identifier(page)).toBeVisible({ timeout: 30_000 });
});

test('the page has the old layout: nav, tabs, Google first, footer', async ({ page }) => {
	await expect(page.getByRole('link', { name: 'Pricing' })).toHaveAttribute('rel', 'external');
	await expect(page.getByRole('navigation').getByRole('link', { name: 'Login' })).toBeVisible();
	await expect(page.getByRole('navigation').getByRole('link', { name: 'Register' })).toBeVisible();
	await expect(page.getByRole('button', { name: 'Google' })).toBeVisible();
	await expect(page.getByRole('link', { name: 'Privacy' })).toBeVisible();
	await expect(page.getByText(/EIOL Inc\. All rights reserved/)).toBeVisible();
});

for (const who of ['demo@eiol.dev', 'demo', '0900000000']) {
	test(`signing in as ${who} lands on the workspace picker (several workspaces, none used yet)`, async ({
		page
	}) => {
		await identifier(page).fill(who);
		await page.getByRole('textbox', { name: 'Password' }).fill('password123');
		await page.getByRole('button', { name: 'Sign in', exact: true }).click();
		await expect(page).toHaveURL(/\/workspaces/, { timeout: 30_000 });
	});
}

test('a wrong password says so and stays on the page', async ({ page }) => {
	await identifier(page).fill('demo@eiol.dev');
	await page.getByRole('textbox', { name: 'Password' }).fill('not-the-password');
	await page.getByRole('button', { name: 'Sign in', exact: true }).click();
	await expect(page.getByText('Incorrect sign-in details or password')).toBeVisible();
	await expect(page).toHaveURL(/\/login/);
});

test('the Register tab opens the sign-up page', async ({ page }) => {
	await page.getByRole('navigation').getByRole('link', { name: 'Register' }).click();
	await expect(page).toHaveURL(/\/signup/);
});

test('an unconfirmed account can have its link resent right here when it signed in by email', async ({
	page
}) => {
	await identifier(page).fill('unverified@eiol.dev');
	await page.getByRole('textbox', { name: 'Password' }).fill('password123');
	await page.getByRole('button', { name: 'Sign in', exact: true }).click();
	await expect(page.getByRole('button', { name: 'Resend verification email' })).toBeVisible();
});

test('an unconfirmed account that signed in by username is sent to the page that asks for the email', async ({
	page
}) => {
	// The server resends by email address, so a username has nothing to send to.
	await identifier(page).fill('unverified');
	await page.getByRole('textbox', { name: 'Password' }).fill('password123');
	await page.getByRole('button', { name: 'Sign in', exact: true }).click();
	await expect(page.getByRole('link', { name: 'Resend verification email' })).toHaveAttribute(
		'href',
		/\/verify-email$/
	);
});
