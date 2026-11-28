import { defineConfig } from '@playwright/test';

// Two worktrees can run e2e side by side: each picks its own port with PW_PORT.
const PORT = Number(process.env.PW_PORT ?? 5199);

// E2E runs against the dev server with the MSW fake backend — no real backend needed.
export default defineConfig({
	testDir: 'tests/e2e',
	globalSetup: './tests/e2e-warmup.ts',
	// English browser: the app follows the browser language until the user picks one.
	use: { baseURL: `http://localhost:${PORT}`, locale: 'en-US' },
	webServer: {
		command: `npm run dev -- --port ${PORT} --strictPort`,
		// Ready = the workbench page compiled (Vite also pre-transforms its imports), not just the
		// port open: a cold compile otherwise lands inside the first test's 5 s expectation.
		url: `http://localhost:${PORT}/src/routes/dev/ui/+page.svelte`,
		reuseExistingServer: false,
		// Error reporting on, pointed at the fake backend, which records what would be sent.
		env: { VITE_SENTRY_DSN: `http://e2epublickey@localhost:${PORT}/1`, VITE_APP_ENV: 'e2e' }
	}
});
