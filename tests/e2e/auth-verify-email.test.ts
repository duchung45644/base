import { expect, test } from '@playwright/test';

// Confirming an address does not sign anyone in (the server does not know the password), so the
// page ends on a sign-in link. Tokens of the mock backend: 'valid', 'expired', anything else.
test('a valid link confirms the address and offers to sign in, keeping where the person was headed', async ({
	page
}) => {
	await page.goto('/verify-email?token=valid&next=%2Facme%2Ftasks');
	await expect(page.getByText('Your email is confirmed. Sign in to continue.')).toBeVisible({
		timeout: 30_000
	});
	const signIn = page.getByRole('main').getByRole('link', { name: 'Sign in' });
	await expect(signIn).toHaveAttribute('href', /\/login\?next=%2Facme%2Ftasks/);
	await signIn.click();
	await expect(page).toHaveURL(/\/login/);
});

test('an expired link offers to send a new one', async ({ page }) => {
	await page.goto('/verify-email?token=expired');
	await expect(page.getByRole('button', { name: 'Resend verification email' })).toBeVisible({
		timeout: 30_000
	});
});

test('a link that was never issued says it is invalid', async ({ page }) => {
	await page.goto('/verify-email?token=nonsense');
	await expect(page.getByText('This link is invalid or has expired')).toBeVisible({
		timeout: 30_000
	});
});

test('opening a workspace tells the server it was the last one used', async ({ page }) => {
	// The mock backend runs in a service worker, so page.route() never sees these requests;
	// the page's own request event does.
	const recorded = page.waitForRequest(
		(request) =>
			request.method() === 'PUT' && request.url().endsWith('/api/me/workspaces/last-used'),
		{ timeout: 60_000 }
	);
	await page.goto('/login');
	await page.getByLabel('Email / Username / Phone number').fill('demo@eiol.dev');
	await page.getByRole('textbox', { name: 'Password' }).fill('password123');
	await page.getByRole('button', { name: 'Sign in', exact: true }).click();
	await expect(page).toHaveURL(/\/workspaces/, { timeout: 30_000 });
	await page.goto('/acme/tasks');
	expect((await recorded).postData()).toBe('{"slug":"acme"}');
});
