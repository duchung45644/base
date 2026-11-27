import { expect, test } from '@playwright/test';
import {
	AVATAR_GROUP_URL,
	EMPTY_STATE_URL,
	PROGRESS_URL,
	RESIZABLE_URL,
	SCROLL_AREA_URL
} from './catalogUrls.ts';

test('an empty table shows the empty state; its action fills the table', async ({ page }) => {
	await page.goto(EMPTY_STATE_URL);
	const table = page.getByRole('grid', { name: 'Tasks' });
	await expect(table).toContainText('No tasks yet');
	await table.getByRole('button', { name: 'Create task' }).click();
	await expect(table.getByRole('row', { name: /My first task/ })).toBeVisible();
	await expect(table).not.toContainText('No tasks yet');
});

test('progress exposes its value; indeterminate has none', async ({ page }) => {
	await page.goto(PROGRESS_URL);
	const bar = page.getByRole('progressbar', { name: 'Uploading report.pdf' });
	await expect(bar).toHaveAttribute('aria-valuenow', '60');
	await expect(bar).toHaveAttribute('aria-valuemax', '100');
	await expect(page.getByRole('progressbar', { name: 'Importing' })).not.toHaveAttribute(
		'aria-valuenow',
		/.*/
	);
	await expect(page.getByRole('progressbar', { name: 'success 50%' })).toHaveAttribute(
		'data-tone',
		'success'
	);
});

test('avatar group: +N names the hidden people on hover and on focus', async ({ page }) => {
	await page.goto(AVATAR_GROUP_URL);
	const stack = page.getByTestId('stack-overflow');
	await expect(stack.getByRole('img')).toHaveCount(4);
	await expect(stack.getByRole('img', { name: 'Nguyễn An' })).toBeVisible();
	const more = stack.getByRole('img', { name: '4 more people' });
	await expect(more).toHaveText('+4');

	await more.hover();
	const tip = page.locator('[data-slot="tooltip-content"]');
	await expect(tip).toContainText('Phạm Dũng');
	await expect(tip).toContainText('Đỗ Hoa');
	await page.mouse.move(0, 0, { steps: 5 });
	await expect(tip).toBeHidden();

	await more.focus();
	await expect(tip).toContainText('Hoàng Em');
});

test('scroll area scrolls its content with the wheel', async ({ page }) => {
	await page.goto(SCROLL_AREA_URL);
	const area = page.getByTestId('scroll-vertical');
	const viewport = area.locator('[data-slot="scroll-area-viewport"]');
	await area.hover();
	await page.mouse.wheel(0, 400);
	await expect.poll(() => viewport.evaluate((node) => node.scrollTop)).toBeGreaterThan(0);
});

test('resizable: arrow keys resize, the bound layout follows and can be set', async ({ page }) => {
	await page.goto(RESIZABLE_URL);
	const layout = page.getByTestId('layout');
	await expect(layout).toHaveText('30 / 70');
	const handle = page.getByRole('separator', { name: 'Drag to resize' }).first();
	await handle.focus();
	await page.keyboard.press('ArrowRight');
	await expect(layout).not.toHaveText('30 / 70');
	await page.keyboard.press('Home');
	await expect(layout).toHaveText('20 / 80');

	await page.getByRole('button', { name: 'Split evenly' }).click();
	await expect(layout).toHaveText('50 / 50');
	await expect(handle).toHaveAttribute('aria-valuenow', '50');
});
