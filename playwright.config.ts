import { defineConfig } from '@playwright/test';

// E2E runs against the dev server with the MSW fake backend — no real backend needed.
export default defineConfig({
	testDir: 'tests/e2e',
	// English browser: the app follows the browser language until the user picks one.
	use: { baseURL: 'http://localhost:5199', locale: 'en-US' },
	webServer: {
		command: 'npm run dev -- --port 5199 --strictPort',
		port: 5199,
		reuseExistingServer: false
	}
});
