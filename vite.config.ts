/// <reference types="vitest/config" />
import { paraglideVitePlugin } from '@inlang/paraglide-js';
import { paraglideOptions } from './i18n.config.js';
import adapter from '@sveltejs/adapter-static';
import { sveltekit } from '@sveltejs/kit/vite';
import { defineConfig } from 'vite';
import { msw } from 'msw/vite';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
	plugins: [
		paraglideVitePlugin(paraglideOptions),
		// Serves the mock worker in dev only, so it never ships in build/.
		{ ...msw({ mode: 'worker-only' }), apply: 'serve' },
		tailwindcss(),
		sveltekit({
			compilerOptions: {
				// Force runes mode for the project, except for libraries. Can be removed in svelte 6.
				runes: ({ filename }) =>
					filename.split(/[/\\]/).includes('node_modules') ? undefined : true
			},

			// SPA: one fallback page, the client router handles every path.
			adapter: adapter({ fallback: 'index.html' })
		})
	],
	optimizeDeps: {
		// Reached only through import() (loaded after the first paint), so Vite's start-up scan
		// misses them; found later, they are optimised mid-session and the page reloads.
		include: ['@sentry/svelte', 'svelte-sonner']
	},
	test: { include: ['src/**/*.test.ts', 'packages/*/src/**/*.test.ts'] }
});
