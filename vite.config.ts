/// <reference types="vitest/config" />
import { paraglideVitePlugin } from '@inlang/paraglide-js';
import { paraglideOptions } from './i18n.config.js';
import adapter from '@sveltejs/adapter-static';
import { sveltekit } from '@sveltejs/kit/vite';
import { defineConfig, loadEnv } from 'vite';
import { msw } from 'msw/vite';
import tailwindcss from '@tailwindcss/vite';

// Sentry's ingest origin, the only host the app sends to besides its own (API calls are same-origin).
const SENTRY_ORIGIN = (
	process.env.VITE_SENTRY_DSN ? new URL(process.env.VITE_SENTRY_DSN).origin : ''
) as `${string}://${string}.${string}` | ''; // the host shape kit.csp's types accept

export default defineConfig(({ mode }) => {
	// Dev only: send the sign-in API to a running identification service instead of the fake
	// backend (set VITE_API_PROXY in .env.local, see README). Unset = everything is fake.
	const apiProxy = loadEnv(mode, process.cwd(), 'VITE_').VITE_API_PROXY;
	return {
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
				adapter: adapter({ fallback: 'index.html' }),

				// Content-Security-Policy as a <meta> in every page, with hashes for SvelteKit's inline
				// boot script, so injected markup cannot run script. Headers a <meta> cannot carry
				// (frame-ancestors, nosniff, HSTS…) are set by the web server: docs/adr/0022.
				csp: {
					mode: 'hash',
					directives: {
						'default-src': ['self'],
						'script-src': ['self'],
						// Inline style attributes: Svelte transitions and bits-ui positioning set them.
						// Google Fonts: the /dev/ui theme comparison loads each theme's font from there.
						'style-src': ['self', 'unsafe-inline', 'https://fonts.googleapis.com'],
						'font-src': ['self', 'https://fonts.gstatic.com'],
						// Avatars come from whatever host the backend stores (Google, Microsoft…).
						'img-src': ['self', 'data:', 'blob:', 'https:'],
						'connect-src': SENTRY_ORIGIN ? ['self', SENTRY_ORIGIN] : ['self'],
						'worker-src': ['self'],
						'object-src': ['none'],
						'base-uri': ['self'],
						'form-action': ['self']
					}
				}
			})
		],
		optimizeDeps: {
			// Reached only through import() (loaded after the first paint), so Vite's start-up scan
			// misses them; found later, they are optimised mid-session and the page reloads.
			include: ['@sentry/svelte', 'svelte-sonner']
		},
		server: apiProxy ? { proxy: { '/api': { target: apiProxy, changeOrigin: true } } } : undefined,
		test: { include: ['src/**/*.test.ts', 'packages/*/src/**/*.test.ts'] }
	};
});
