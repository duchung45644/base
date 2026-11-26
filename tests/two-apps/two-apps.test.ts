import { expect, test, type Page } from '@playwright/test';

// The old app is a React SPA mounted on #root; the new one is SvelteKit.
const isOldApp = (page: Page) =>
	page
		.locator('#root')
		.count()
		.then((n) => n === 1);
/** Which app nginx answered with, read from the HTML itself (the new app may leave at once). */
const servesNewApp = async (page: Page, path: string) => {
	const response = await page.goto(path);
	return (await response?.text())?.includes('__sveltekit') ?? false;
};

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
	expect(await servesNewApp(page, '/tasks')).toBe(false);
	expect(await isOldApp(page)).toBe(true);
});

test('opting in serves the new app on a moved prefix, with all its assets', async ({ page }) => {
	const broken = collectBrokenAssets(page);
	await page.goto('/__ui/next');
	expect(new URL(page.url()).pathname).toBe('/');
	expect(await isOldApp(page)).toBe(true); // "/" has not moved

	expect(await servesNewApp(page, '/tasks')).toBe(true);
	expect(broken).toEqual([]);
});

test('without a session the new app sends the user to sign in (the old app page)', async ({
	page
}) => {
	await page.goto('/__ui/next');
	await page.goto('/tasks');
	// Backend is a 401 stub: the new app boots, finds no session and leaves for /login.
	await page.waitForURL('**/login');
	expect(await isOldApp(page)).toBe(true);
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
	expect(await servesNewApp(page, '/tasks')).toBe(true);

	await page.goto('/__ui/classic');
	expect((await context.cookies()).find((c) => c.name === 'eios_ui')).toBeUndefined();
	await page.goto('/tasks');
	expect(await isOldApp(page)).toBe(true);
});
