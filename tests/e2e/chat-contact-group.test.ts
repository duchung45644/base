import { expect, test } from '@playwright/test';

// The two dialogs beside the chat search: add a contact, create a group. English locale.
test.beforeEach(async ({ page }) => {
	await page.goto('/acme/chat');
	await expect(page.getByRole('button', { name: 'Add contact' })).toBeVisible({ timeout: 30_000 });
});

test('add contact: search a member, add them, the button turns to Added', async ({ page }) => {
	await page.getByRole('button', { name: 'Add contact' }).click();
	const dialog = page.getByRole('dialog', { name: 'Add contact' });
	await expect(dialog.getByText('Type a name or email to find someone')).toBeVisible();
	await dialog.getByRole('searchbox').fill('Hoa');
	await expect(dialog.getByText('Lê Hoa')).toBeVisible();
	await dialog.getByRole('button', { name: 'Add', exact: true }).first().click();
	await expect(dialog.getByRole('button', { name: 'Added' })).toBeDisabled();
	await dialog.getByRole('searchbox').fill('zzzz-nobody');
	await expect(dialog.getByText('No one matches')).toBeVisible();
});

test('new group: asks for a name and two people, then creates', async ({ page }) => {
	await page.getByRole('button', { name: 'New group' }).click();
	const dialog = page.getByRole('dialog', { name: 'New group' });
	await dialog.getByRole('button', { name: 'Create group' }).click();
	await expect(dialog.getByText('Enter a group name')).toBeVisible();
	await expect(dialog.getByText('Choose at least 2 people')).toBeVisible();
	await dialog.getByLabel(/Group name/).fill('Product team');
	await dialog.getByRole('checkbox', { name: 'Lê Hoa' }).click();
	await dialog.getByRole('checkbox', { name: 'John Smith' }).click();
	await expect(dialog.getByText('2 selected')).toBeVisible();
	await dialog.getByRole('button', { name: 'Create group' }).click();
	await expect(page.getByText('Group "Product team" was created')).toBeVisible();
	await expect(dialog).toBeHidden();
});
