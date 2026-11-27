import { expect, test } from '@playwright/test';
import { CATALOG } from '../../src/routes/dev/ui/catalog.ts';

// e2e turns error reporting on with a DSN on the dev server; the fake backend that answers it
// runs only inside the app shell, so on /dev/ui Sentry's start-up envelope gets a 404. That is
// the test harness talking to itself, not the page under test.
const SENTRY_ENVELOPE = '/api/1/envelope/';

test('the index lists every catalog entry, each linking to its page', async ({ page }) => {
	await page.goto('/dev/ui');
	const main = page.getByRole('main');
	for (const entry of CATALOG) {
		await expect(main.locator(`a[href="/dev/ui/${entry.group}/${entry.id}"]`)).toBeVisible();
	}
});

for (const entry of CATALOG) {
	test(`${entry.group}/${entry.id} renders without console errors`, async ({ page }) => {
		const errors: string[] = [];
		page.on('console', (message) => {
			if (message.type() !== 'error') return;
			if (message.location().url.includes(SENTRY_ENVELOPE)) return;
			errors.push(message.text());
		});
		page.on('pageerror', (error) => errors.push(error.message));

		await page.goto(`/dev/ui/${entry.group}/${entry.id}`);
		await expect(page.getByRole('heading', { level: 1, name: entry.title })).toBeVisible();
		if (entry.importLine)
			await expect(page.getByTestId('import-line')).toHaveText(entry.importLine);
		await expect(page.getByRole('link', { name: entry.title, exact: true })).toHaveAttribute(
			'aria-current',
			'page'
		);
		expect(errors).toEqual([]);
	});
}

test('an unknown page answers 404', async ({ page }) => {
	await page.goto('/dev/ui/forms/no-such-part');
	await expect(page.getByText('404', { exact: true })).toBeVisible();
});

test('the theme toggle switches the .dark class', async ({ page }) => {
	await page.goto('/dev/ui/forms/button');
	const html = page.locator('html');
	const theme = page.getByRole('group', { name: 'Theme' });
	await theme.getByRole('button', { name: 'Dark' }).click();
	await expect(html).toHaveClass(/\bdark\b/);
	await theme.getByRole('button', { name: 'Light' }).click();
	await expect(html).not.toHaveClass(/\bdark\b/);
});

test('the colours page measures contrast in each theme', async ({ page }) => {
	await page.goto('/dev/ui/foundations/colours');
	const contrastOf = (token: string) =>
		page.locator(`[data-token="${token}"]`).getByTestId('contrast');
	const theme = page.getByRole('group', { name: 'Theme' });
	await theme.getByRole('button', { name: 'Light' }).click();
	await expect(contrastOf('foreground')).toHaveText(/^\d+\.\d\d:1 · AAA$/);
	const muted = await contrastOf('muted-foreground').textContent();
	await theme.getByRole('button', { name: 'Dark' }).click();
	await expect(contrastOf('muted-foreground')).not.toHaveText(muted ?? '');
	await expect(contrastOf('foreground')).toHaveText(/AAA$/);
});

test('search filters the sidebar', async ({ page }) => {
	await page.goto('/dev/ui');
	const nav = page.getByRole('navigation', { name: 'Components' });
	await page.getByPlaceholder('Search components').fill('toast');
	await expect(nav.getByRole('link', { name: 'Toast' })).toBeVisible();
	await expect(nav.getByRole('link', { name: 'Button' })).toBeHidden();
	await page.getByPlaceholder('Search components').fill('zzz');
	await expect(nav).toContainText('No component matches.');
});

test('a toast with "Undo" runs its action', async ({ page }) => {
	await page.goto('/dev/ui/overlays/sonner');
	await page.getByRole('button', { name: 'With "Undo"' }).click();
	await page.getByRole('button', { name: 'Undo', exact: true }).click();
	await expect(page.getByTestId('toast-undone')).toHaveText('Undone: 1');
});
