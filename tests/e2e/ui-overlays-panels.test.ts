import { expect, test } from '@playwright/test';
import { CONTEXT_MENU_URL, HOVER_CARD_URL, SHEET_URL } from './catalogUrls.ts';

test.describe('sheet', () => {
	test.beforeEach(async ({ page }) => {
		await page.goto(SHEET_URL);
	});

	test('a task peeks in from the right; Esc closes it and focus goes back to the row', async ({
		page
	}) => {
		const row = page.getByRole('list', { name: 'Tasks' }).getByRole('button', {
			name: /Review the hiring brief/
		});
		await row.click();
		const peek = page.getByRole('dialog', { name: 'Review the hiring brief' });
		await expect(peek).toBeVisible();
		await expect(peek).toHaveAttribute('data-side', 'right');
		await expect(peek).toHaveAttribute('data-size', 'lg');
		await expect(peek).toContainText('Owner: Bình');

		await page.keyboard.press('Escape');
		await expect(peek).toBeHidden();
		await expect(row).toBeFocused();
	});

	test('focus stays inside the open sheet; the close button names itself', async ({ page }) => {
		await page.getByRole('button', { name: 'Open sheet' }).click();
		const sheet = page.getByTestId('playground-sheet');
		await expect(sheet).toBeVisible();
		for (let step = 0; step < 6; step++) {
			await page.keyboard.press('Tab');
			const isInside = await sheet.evaluate((node) => node.contains(document.activeElement));
			expect(isInside).toBe(true);
		}
		await sheet.getByRole('button', { name: 'Close' }).click();
		await expect(sheet).toBeHidden();
	});

	test('each side opens from its edge; a bottom sheet spans the width', async ({ page }) => {
		for (const side of ['left', 'bottom', 'right']) {
			await page.getByRole('button', { name: side, exact: true }).click();
			const sheet = page.getByRole('dialog', { name: `From the ${side}` });
			await expect(sheet).toHaveAttribute('data-side', side);
			const viewport = page.viewportSize();
			if (!viewport) throw new Error('no viewport');
			// Polled: the sheet slides in from its edge before it settles there.
			const edges = async () => {
				const box = await sheet.boundingBox();
				return box && { left: Math.round(box.x), right: Math.round(box.x + box.width) };
			};
			if (side === 'left') await expect.poll(edges).toMatchObject({ left: 0 });
			if (side === 'right') await expect.poll(edges).toMatchObject({ right: viewport.width });
			if (side === 'bottom') await expect.poll(edges).toEqual({ left: 0, right: viewport.width });
			await page.keyboard.press('Escape');
			await expect(sheet).toBeHidden();
		}
	});

	test('size widens a side sheet', async ({ page }) => {
		const widthAt = async (size: string) => {
			await page.getByRole('combobox', { name: 'size' }).click();
			await page.getByRole('option', { name: size, exact: true }).click();
			await page.getByRole('button', { name: 'Open sheet' }).click();
			const sheet = page.getByTestId('playground-sheet');
			await expect(sheet).toHaveAttribute('data-size', size);
			const width = (await sheet.boundingBox())?.width ?? 0;
			await page.keyboard.press('Escape');
			await expect(sheet).toBeHidden();
			return width;
		};
		const small = await widthAt('sm');
		const large = await widthAt('lg');
		expect(large).toBeGreaterThan(small);
	});
});

test.describe('hover card', () => {
	test('hovering a mention shows the card; leaving hides it; the link still works', async ({
		page
	}) => {
		await page.goto(HOVER_CARD_URL);
		const mention = page.getByTestId('mention');
		await expect(mention).toHaveAttribute('href', '#people/an');
		await mention.hover();
		const card = page.getByTestId('mention-card');
		await expect(card).toBeVisible();
		await expect(card).toContainText('Product designer');

		// In steps: the card keeps open while the pointer travels towards it (bits-ui grace area).
		await page.mouse.move(0, 0, { steps: 5 });
		await expect(card).toBeHidden();
	});

	test('keyboard focus on the mention shows the card too', async ({ page }) => {
		await page.goto(HOVER_CARD_URL);
		await page.getByTestId('mention').focus();
		await expect(page.getByTestId('mention-card')).toBeVisible();
	});
});

test.describe('context menu', () => {
	test.beforeEach(async ({ page }) => {
		await page.goto(CONTEXT_MENU_URL);
	});

	test('right-click opens the menu; arrow keys and Enter pick an item', async ({ page }) => {
		await page.getByTestId('context-target').click({ button: 'right' });
		const menu = page.getByRole('menu');
		await expect(menu).toBeVisible();
		await page.keyboard.press('ArrowDown');
		await page.keyboard.press('ArrowDown');
		await page.keyboard.press('Enter');
		await expect(menu).toBeHidden();
		await expect(page.getByTestId('context-last')).toHaveText('Copy link');
	});

	test('Esc closes without acting; the checkbox item toggles', async ({ page }) => {
		const target = page.getByTestId('context-target');
		await target.click({ button: 'right' });
		await page.keyboard.press('Escape');
		await expect(page.getByRole('menu')).toBeHidden();
		await expect(page.getByTestId('context-last')).toHaveText('—');

		await target.click({ button: 'right' });
		await page.getByRole('menuitemcheckbox', { name: 'Watch' }).click();
		await expect(page.getByTestId('context-watch')).toHaveText('Watching: no');
	});

	test('a sub-menu moves the task; delete offers Undo', async ({ page }) => {
		const target = page.getByTestId('context-target');
		await target.click({ button: 'right' });
		await page.getByRole('menuitem', { name: 'Move to' }).hover();
		await page.getByRole('menuitemradio', { name: 'Done' }).click();
		await expect(target).toContainText('Done');

		await target.click({ button: 'right' });
		await page.getByRole('menuitem', { name: 'Delete' }).click();
		await expect(target).toBeHidden();
		await page.getByRole('button', { name: 'Undo' }).click();
		await expect(page.getByTestId('context-target')).toBeVisible();
	});
});
