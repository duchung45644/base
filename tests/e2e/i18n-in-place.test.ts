import { expect, test, type Page } from '@playwright/test';
import { readdirSync, readFileSync } from 'node:fs';
import { CATALOG } from '../../src/routes/dev/ui/catalog.ts';

// A language change re-renders in place (no reload). A word computed once and kept — a label
// in a plain const, a formatter built at start — would stay English. Each page is switched to
// Vietnamese in place and compared with the same page opened fresh in Vietnamese: an English
// message text found only in the switched page is stuck. Demo literals appear in both, so they
// never count.
// Messages are split per area (messages/<area>/<locale>.json); read them all.
const readLocale = (locale: string): Record<string, string> =>
	Object.assign(
		{},
		...readdirSync('messages').map((area) =>
			JSON.parse(readFileSync(`messages/${area}/${locale}.json`, 'utf8'))
		)
	);
const en = readLocale('en');
const vi = readLocale('vi');
const ENGLISH_ONLY = Object.entries(en)
	.filter(([key, text]) => key !== '$schema' && text !== vi[key])
	.map(([, text]) => text)
	.filter((text) => text.length >= 4 && !text.includes('{'));

async function bodyText(page: Page): Promise<string> {
	await page.waitForLoadState('networkidle');
	return page.locator('body').innerText();
}

const switchToVietnamese = (page: Page) =>
	page.locator('header').getByRole('button', { name: 'VI', exact: true }).click();

const PAGES = ['/dev/ui', ...CATALOG.map((entry) => `/dev/ui/${entry.group}/${entry.id}`)];

for (const url of PAGES) {
	test(`no English is left after switching ${url} to Vietnamese in place`, async ({ page }) => {
		// The browser is English, so the page opens in English; switch in place and read it.
		await page.goto(url);
		await switchToVietnamese(page);
		await expect(page.locator('html')).toHaveAttribute('lang', 'vi');
		const switched = await bodyText(page);

		// The choice is remembered: a reload opens the same page fresh in Vietnamese.
		await page.reload();
		await expect(page.locator('html')).toHaveAttribute('lang', 'vi');
		const expected = await bodyText(page);

		const stuck = ENGLISH_ONLY.filter(
			(text) => switched.includes(text) && !expected.includes(text)
		);
		expect(stuck).toEqual([]);
	});
}
