import { expect, test, type Page } from '@playwright/test';
import en from '../../messages/en.json' with { type: 'json' };
import vi from '../../messages/vi.json' with { type: 'json' };
import { CATALOG } from '../../src/routes/dev/ui/catalog.ts';

// A language change re-renders in place (no reload). A word computed once and kept — a label
// in a plain const, a formatter built at start — would stay English. Each page is switched to
// Vietnamese in place and compared with the same page opened fresh in Vietnamese: an English
// message text found only in the switched page is stuck. Demo literals appear in both, so they
// never count.
const ENGLISH_ONLY = Object.entries(en as Record<string, string>)
	.filter(([key, text]) => key !== '$schema' && text !== (vi as Record<string, string>)[key])
	.map(([, text]) => text)
	.filter((text) => text.length >= 4 && !text.includes('{'));

async function bodyText(page: Page): Promise<string> {
	await page.waitForLoadState('networkidle');
	return page.locator('body').innerText();
}

async function openIn(page: Page, url: string, locale: 'en' | 'vi'): Promise<void> {
	await page.addInitScript((value) => localStorage.setItem('locale', value), locale);
	await page.goto(url);
}

const PAGES = ['/dev/ui', ...CATALOG.map((entry) => `/dev/ui/${entry.group}/${entry.id}`)];

for (const url of PAGES) {
	test(`no English is left after switching ${url} to Vietnamese in place`, async ({ browser }) => {
		const fresh = await browser.newPage();
		await openIn(fresh, url, 'vi');
		const expected = await bodyText(fresh);
		await fresh.close();

		const page = await browser.newPage();
		await openIn(page, url, 'en');
		await page.locator('header').getByRole('button', { name: 'VI', exact: true }).click();
		await expect(page.locator('html')).toHaveAttribute('lang', 'vi');
		const switched = await bodyText(page);
		await page.close();

		const stuck = ENGLISH_ONLY.filter(
			(text) => switched.includes(text) && !expected.includes(text)
		);
		expect(stuck).toEqual([]);
	});
}
