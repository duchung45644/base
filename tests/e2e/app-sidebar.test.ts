import { expect, test, type Page } from '@playwright/test';

// The left sidebar: mini or wide, as in the old app. English locale.
const sidebar = (page: Page) => page.locator('[data-slot="sidebar-container"]');
const widthOf = async (page: Page) => Math.round((await sidebar(page).boundingBox())?.width ?? 0);

test.beforeEach(async ({ page }) => {
	await page.goto('/acme/chat');
	// Cold server: the first visit compiles the app routes.
	await expect(sidebar(page)).toBeVisible({ timeout: 30_000 });
});

test('a first visit starts mini (64 px), icons only', async ({ page }) => {
	await expect.poll(() => widthOf(page)).toBe(64);
	await expect(page.getByRole('button', { name: 'Expand' })).toBeVisible();
});

test('Expand opens the wide sidebar (250 px) with labels, Collapse goes back', async ({ page }) => {
	await page.getByRole('button', { name: 'Expand' }).click();
	await expect.poll(() => widthOf(page)).toBe(250);
	await expect(sidebar(page).getByText('Tasks')).toBeVisible();

	await page.getByRole('button', { name: 'Collapse' }).click();
	await expect.poll(() => widthOf(page)).toBe(64);
});

test('the row of the open screen is the current page, a sibling is not', async ({ page }) => {
	const nav = page.getByRole('navigation', { name: 'Main navigation' });
	await expect(nav.getByRole('link', { name: 'Chat' })).toHaveAttribute('aria-current', 'page');
	await expect(nav.getByRole('link', { name: 'Tasks' })).not.toHaveAttribute('aria-current');
});

test('a row opens its screen', async ({ page }) => {
	await page
		.getByRole('navigation', { name: 'Main navigation' })
		.getByRole('link', { name: 'Tasks' })
		.click();
	await expect(page).toHaveURL(/\/acme\/tasks/);
});

test('a row without a screen yet is disabled, not a dead link', async ({ page }) => {
	const email = page.getByRole('navigation', { name: 'Main navigation' }).getByRole('button', {
		name: 'Email'
	});
	await expect(email).toHaveAttribute('aria-disabled', 'true');
});

test('the account menu offers the language and asks before signing out', async ({ page }) => {
	await page.getByRole('button', { name: 'Expand' }).click();
	await page.getByRole('button', { name: /^Account/ }).click();
	await expect(page.getByRole('menuitemradio', { name: 'English' })).toBeVisible();
	await page.getByRole('menuitem', { name: 'Sign out' }).click();
	await expect(page.getByRole('alertdialog', { name: 'Sign out of this account?' })).toBeVisible();
	await page.getByRole('button', { name: 'Cancel' }).click();
	await expect(page.getByRole('alertdialog')).toBeHidden();
	await expect(page).toHaveURL(/\/chat/);
});

test('the workspace menu lists the workspaces and marks the current one', async ({ page }) => {
	await page.getByRole('button', { name: /^Workspace Acme/ }).click();
	// Name and address are both shown: two workspaces may share a name, never an address.
	await expect(page.getByRole('menuitemradio', { name: 'Acme acme' })).toHaveAttribute(
		'aria-checked',
		'true'
	);
	await expect(page.getByRole('menuitemradio', { name: 'Globex globex' })).toBeVisible();
});
