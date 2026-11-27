import { expect, test, type Page } from '@playwright/test';

// FileUpload collects files from the dialog or a drop, refuses what breaks the limits with a
// message per file, and lists the rest with a remove button each.
const URL = '/dev/ui/forms/file-upload';

const playground = (page: Page) => page.getByRole('region', { name: 'Playground' });
const shownValue = (page: Page) => page.getByLabel('Playground value');
const fileInput = (page: Page) => playground(page).locator('input[type=file]');
const file = (name: string, mimeType: string, size = 100) => ({
	name,
	mimeType,
	buffer: Buffer.alloc(size)
});

test('the button is named by the field label and reachable with the keyboard', async ({ page }) => {
	await page.goto(URL);
	const button = page.getByRole('button', { name: 'Attachments' });
	await expect(button).toHaveText('Choose files');
	await expect(button).toHaveAccessibleDescription(/never uploaded/);
	const chooser = page.waitForEvent('filechooser');
	await button.focus();
	await page.keyboard.press('Enter');
	await (await chooser).setFiles([file('plan.pdf', 'application/pdf')]);
	await expect(shownValue(page)).toHaveText('plan.pdf');
});

test('chosen files are listed with their size; remove moves focus on', async ({ page }) => {
	await page.goto(URL);
	await fileInput(page).setInputFiles([
		file('a.png', 'image/png', 1536),
		file('b.pdf', 'application/pdf')
	]);
	const list = page.getByRole('list', { name: 'Chosen files' }).first();
	await expect(list.getByRole('listitem')).toHaveCount(2);
	await expect(list.getByRole('listitem').first()).toContainText('1.5 KB');
	await list.getByRole('button', { name: 'Remove a.png' }).click();
	await expect(shownValue(page)).toHaveText('b.pdf');
	await expect(list.getByRole('button', { name: 'Remove b.pdf' })).toBeFocused();
	await page.keyboard.press('Enter');
	await expect(shownValue(page)).toHaveText('none');
	await expect(page.getByRole('button', { name: 'Attachments' })).toBeFocused();
});

test('files past the type, size and count limits are refused, each with a reason', async ({
	page
}) => {
	await page.goto(URL);
	await fileInput(page).setInputFiles([
		file('run.exe', 'application/x-msdownload'),
		file('huge.png', 'image/png', 2 * 1024 * 1024),
		file('1.png', 'image/png'),
		file('2.png', 'image/png'),
		file('3.png', 'image/png'),
		file('4.png', 'image/png')
	]);
	const alert = playground(page).getByRole('alert');
	await expect(alert.getByRole('listitem')).toHaveText([
		'run.exe: this type of file is not accepted',
		'huge.png: larger than 1 MB',
		'At most 3 files'
	]);
	await expect(shownValue(page)).toHaveText('1.png, 2.png, 3.png');
});

test('dropping files on the zone adds them and highlights it while dragging', async ({ page }) => {
	await page.goto(URL);
	const zone = playground(page).locator('[data-slot=file-upload] > [role=presentation]');
	const transfer = await page.evaluateHandle(() => {
		const data = new DataTransfer();
		data.items.add(new File(['x'], 'dropped.pdf', { type: 'application/pdf' }));
		return data;
	});
	await zone.dispatchEvent('dragenter', { dataTransfer: transfer });
	await expect(zone).toHaveAttribute('data-dragging', '');
	await zone.dispatchEvent('drop', { dataTransfer: transfer });
	await expect(zone).not.toHaveAttribute('data-dragging');
	await expect(shownValue(page)).toHaveText('dropped.pdf');
});

test('a single-file field replaces its file; disabled and invalid states', async ({ page }) => {
	await page.goto(URL);
	const avatar = page.locator('[data-slot=file-upload]', {
		has: page.getByRole('button', { name: 'Avatar' })
	});
	await avatar.locator('input[type=file]').setInputFiles([file('one.png', 'image/png')]);
	await avatar.locator('input[type=file]').setInputFiles([file('two.png', 'image/png')]);
	await expect(avatar.getByRole('listitem')).toHaveText([/two\.png/]);
	await expect(page.getByRole('button', { name: 'Disabled' })).toBeDisabled();
	await expect(page.getByRole('button', { name: 'Invalid' })).toHaveAttribute(
		'aria-invalid',
		'true'
	);
});
