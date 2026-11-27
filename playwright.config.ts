import { defineConfig } from '@playwright/test';

// E2E runs against the dev server with the MSW fake backend — no real backend needed.
export default defineConfig({
	testDir: 'tests/e2e',
	// English browser: the app follows the browser language until the user picks one.
	use: { baseURL: 'http://localhost:5199', locale: 'en-US' },
	webServer: {
		command: 'npm run dev -- --port 5199 --strictPort',
		// Ready = the workbench page compiled (Vite also pre-transforms its imports), not just the
		// port open: a cold compile otherwise lands inside the first test's 5 s expectation.
		url: 'http://localhost:5199/src/routes/dev/ui/+page.svelte',
		reuseExistingServer: false,
		// Error reporting on, pointed at the fake backend, which records what would be sent.
		env: { VITE_SENTRY_DSN: 'http://e2epublickey@localhost:5199/1', VITE_APP_ENV: 'e2e' }
	}
});
