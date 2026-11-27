import { expect, test } from '@playwright/test';
import { BREADCRUMB_URL, TABS_URL } from './catalogUrls.ts';

test.describe('tabs', () => {
	test('arrow keys move and select (automatic); Home and End jump', async ({ page }) => {
		await page.goto(TABS_URL);
		const list = page.getByRole('tablist', { name: 'Task views (playground)' });
		await list.getByRole('tab', { name: 'Overview' }).click();
		await page.keyboard.press('ArrowRight');
		const activity = list.getByRole('tab', { name: 'Activity' });
		await expect(activity).toBeFocused();
		await expect(activity).toHaveAttribute('aria-selected', 'true');

		await page.keyboard.press('End');
		// The disabled tab is skipped.
		await expect(list.getByRole('tab', { name: 'Files' })).toBeFocused();
		await page.keyboard.press('Home');
		await expect(list.getByRole('tab', { name: 'Overview' })).toHaveAttribute(
			'aria-selected',
			'true'
		);
	});

	test('manual activation: arrows only focus, Enter selects', async ({ page }) => {
		await page.goto(TABS_URL);
		await page.getByRole('combobox', { name: 'activationMode' }).click();
		await page.getByRole('option', { name: 'manual' }).click();
		const list = page.getByRole('tablist', { name: 'Task views (playground)' });
		await list.getByRole('tab', { name: 'Overview' }).click();
		await page.keyboard.press('ArrowRight');
		const activity = list.getByRole('tab', { name: 'Activity' });
		await expect(activity).toBeFocused();
		await expect(activity).toHaveAttribute('aria-selected', 'false');
		await page.keyboard.press('Enter');
		await expect(activity).toHaveAttribute('aria-selected', 'true');
	});

	test('the URL holds the tab: switching rewrites it, a reload keeps it', async ({ page }) => {
		await page.goto(TABS_URL);
		const list = page.getByRole('tablist', { name: 'Task views', exact: true });
		await list.getByRole('tab', { name: 'Files' }).click();
		await expect(page).toHaveURL(/\?tab=files$/);
		await expect(page.getByTestId('url-tab')).toHaveText('files');

		await page.reload();
		await expect(
			page.getByRole('tablist', { name: 'Task views', exact: true }).getByRole('tab', {
				name: 'Files'
			})
		).toHaveAttribute('aria-selected', 'true');
		await expect(page.getByRole('tabpanel', { name: 'Files' })).toContainText(
			'files of task T-101'
		);
	});

	test('an unknown ?tab falls back to the first tab', async ({ page }) => {
		await page.goto(`${TABS_URL}?tab=nope`);
		await expect(page.getByTestId('url-tab')).toHaveText('overview');
	});
});

test.describe('breadcrumb', () => {
	test.beforeEach(async ({ page }) => {
		await page.goto(BREADCRUMB_URL);
	});

	test('a long trail keeps the first and last levels and folds the middle', async ({ page }) => {
		const trail = page.getByTestId('long-trail').getByRole('navigation', { name: 'Breadcrumb' });
		await expect(trail.getByRole('link', { name: 'Workspace' })).toBeVisible();
		await expect(trail.getByRole('link', { name: 'Hero copy' })).toBeVisible();
		await expect(trail.getByText('Final review')).toHaveAttribute('aria-current', 'page');
		await expect(trail.getByText('Campaign 2027')).toHaveCount(0);

		await trail.getByRole('button', { name: 'Show hidden levels' }).click();
		const menu = page.getByRole('menu');
		await expect(menu.getByRole('menuitem')).toHaveText([
			'Marketing',
			'Campaign 2027',
			'Launch week',
			'Landing page'
		]);
		await expect(menu.getByRole('menuitem', { name: 'Launch week' })).toHaveAttribute(
			'href',
			'#level-4'
		);
	});

	test('the hidden levels are reachable by keyboard', async ({ page }) => {
		const trail = page.getByTestId('long-trail');
		await trail.getByRole('button', { name: 'Show hidden levels' }).focus();
		await page.keyboard.press('Enter');
		await expect(page.getByRole('menuitem', { name: 'Marketing' })).toBeFocused();
		await page.keyboard.press('ArrowDown');
		await expect(page.getByRole('menuitem', { name: 'Campaign 2027' })).toBeFocused();
		await page.keyboard.press('Enter');
		await expect(page).toHaveURL(/#level-3$/);
	});

	test('a short trail shows every level, with no menu', async ({ page }) => {
		const short = page.locator('section', { hasText: 'Short trail' });
		await expect(short.getByRole('listitem').filter({ hasText: /\w/ })).toHaveText([
			'Workspace',
			'Marketing',
			'Campaign 2027'
		]);
		await expect(short.getByRole('button', { name: 'Show hidden levels' })).toHaveCount(0);
	});
});
