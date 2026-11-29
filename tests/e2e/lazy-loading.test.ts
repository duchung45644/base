import { expect, test, type BrowserContext, type Page } from '@playwright/test';

// The Sentry SDK, the Toaster and ConfirmHost are fetched after the first paint; nothing raised
// before they arrive may be lost. The SDK's module request is held until the page has thrown. The
// two hosts cannot be held the same way under the dev server: there @eiol/ui's index files import
// them statically (only the production build drops the unused export), so those tests act on a
// cold page instead, before the idle fetch has mounted the host.

/** Holds every request matching `pattern` until the returned release() is called. */
async function holdModule(context: BrowserContext, pattern: string): Promise<() => void> {
	let release = (): void => {};
	const released = new Promise<void>((resolve) => (release = resolve));
	await context.route(pattern, async (route) => {
		await released;
		await route.continue();
	});
	return release;
}

const readErrorEnvelopes = async (page: Page): Promise<string[]> =>
	(
		await page.evaluate(
			async () => (await fetch('/__mock/sentry-events')).json() as Promise<string[]>
		)
	).filter((envelope) => envelope.includes('"type":"event"'));

test('an error thrown before Sentry has loaded still reaches it', async ({ page, context }) => {
	const release = await holdModule(context, '**/@sentry_svelte.js*');
	await page.goto('/acme/tasks');
	await expect(page.getByRole('checkbox', { name: 'Mark done: Write the spike' })).toBeVisible();
	await page.evaluate(() => {
		setTimeout(() => {
			throw new Error('thrown before the SDK arrived');
		});
	});
	await page.waitForTimeout(500);
	// Nothing is sent while the SDK is held back: the error is waiting in the queue.
	expect(await readErrorEnvelopes(page)).toHaveLength(0);
	release();
	await expect
		.poll(async () => (await readErrorEnvelopes(page)).join('\n'))
		.toContain('thrown before the SDK arrived');
});

test('the first toast shows even when raised on a cold page', async ({ page }) => {
	await page.goto('/dev/ui/overlays/sonner');
	await page.getByRole('button', { name: 'Success', exact: true }).click();
	await expect(page.getByText('Task saved')).toBeVisible();
});

test('the first confirm opens even when asked on a cold page', async ({ page }) => {
	await page.goto('/dev/ui/overlays/confirm');
	await page.getByRole('button', { name: 'Neutral' }).click();
	const dialog = page.getByRole('alertdialog');
	await expect(dialog).toContainText('Publish now?');
	await dialog.getByRole('button', { name: 'Publish' }).click();
	await expect(page.getByText('Answer: yes')).toBeVisible();
});
