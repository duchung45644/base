import { expect, test, type Page } from '@playwright/test';

// The old app is a React SPA mounted on #root; the new one is SvelteKit.
const isOldApp = (page: Page) =>
	page
		.locator('#root')
		.count()
		.then((n) => n === 1);
const isNewApp = (page: Page) =>
	page.evaluate(
		() => document.querySelector('script')?.textContent?.includes('__sveltekit') ?? false
	);

/** Same-origin requests that came back 404/5xx — a missing bundle shows up here. */
function collectBrokenAssets(page: Page): string[] {
	const broken: string[] = [];
	page.on('response', (response) => {
		const url = new URL(response.url());
		const isAsset = /\.(js|css|svg|woff2?|png)$/.test(url.pathname);
		if (isAsset && response.status() >= 400) broken.push(`${response.status()} ${url.pathname}`);
	});
	return broken;
}

test('without the cookie every page is the old app', async ({ page }) => {
	await page.goto('/tasks');
	expect(await isOldApp(page)).toBe(true);
	expect(await isNewApp(page)).toBe(false);
});

test('opting in serves the new app on a moved prefix, with all its assets', async ({ page }) => {
	const broken = collectBrokenAssets(page);
	await page.goto('/__ui/next');
	expect(new URL(page.url()).pathname).toBe('/');
	expect(await isOldApp(page)).toBe(true); // "/" has not moved

	await page.goto('/tasks');
	expect(await isNewApp(page)).toBe(true);
	// Backend is a 401 stub: the new app boots, finds no session, says so in the user's language.
	await expect(page.getByText('You are signed out.')).toBeVisible();
	expect(broken).toEqual([]);
});

test('opted in, a path that has not moved is still the old app', async ({ page }) => {
	await page.goto('/__ui/next');
	await page.goto('/email');
	expect(await isOldApp(page)).toBe(true);
});

test('the new app bundles are cached for a year, its entry never', async ({ page }) => {
	await page.goto('/__ui/next');
	const [entry] = await Promise.all([
		page.waitForResponse((r) => new URL(r.url()).pathname === '/tasks'),
		page.goto('/tasks')
	]);
	expect(entry.headers()['cache-control']).toContain('no-cache');

	const bundle = await page.waitForResponse((r) => r.url().includes('/_app/immutable/'));
	expect(bundle.headers()['cache-control']).toContain('immutable');
});

test('going back to classic clears the cookie and the old app answers again', async ({
	page,
	context
}) => {
	await page.goto('/__ui/next');
	await page.goto('/tasks');
	expect(await isNewApp(page)).toBe(true);

	await page.goto('/__ui/classic');
	expect((await context.cookies()).find((c) => c.name === 'eios_ui')).toBeUndefined();
	await page.goto('/tasks');
	expect(await isOldApp(page)).toBe(true);
});
