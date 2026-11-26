import { defineConfig } from '@playwright/test';

// Runs against deploy/local/two-apps.sh: real nginx, the old app's dist and this repo's build.
export default defineConfig({
	testDir: '.',
	use: { baseURL: 'http://127.0.0.1:18090', locale: 'en-US' }
});
