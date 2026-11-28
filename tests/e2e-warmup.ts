import { chromium, type FullConfig } from '@playwright/test';

// Paraglide 3.2.2 calls reloadEnvironments() on its first message publication; Vite buffers that
// full-reload while no client is connected and hands it to the first page that connects. Without
// this, the first test after a server start is reloaded mid-test. Here a throwaway page takes it.
// Remove when Paraglide stops reloading on first publish (upstream issue drafted 28/11/2026).
export default async function warmUp(config: FullConfig): Promise<void> {
	const baseURL = config.projects[0].use.baseURL;
	const browser = await chromium.launch();
	const page = await browser.newPage();
	await page.goto(`${baseURL}/dev/ui`);
	// The buffered reload arrives once the HMR socket connects; no reload within 10 s means none was queued.
	await page.waitForEvent('framenavigated', { timeout: 10_000 }).catch(() => undefined);
	await page.waitForLoadState('load');
	await browser.close();
}
