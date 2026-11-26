import { defineConfig } from 'orval';

// One project per backend service. Orval emits plain fetch functions, types and MSW mocks;
// query hooks are written by hand in features/*/api so every key goes through scopedKey().
export default defineConfig({
	spike: {
		input: { target: './openapi/spike.json' },
		output: {
			target: './src/lib/api/generated/spike/client.ts',
			schemas: './src/lib/api/generated/spike/model',
			client: 'fetch',
			mode: 'split',
			mock: true,
			clean: true,
			override: {
				mutator: { path: './src/lib/api/transport/http.ts', name: 'httpRequest' },
				// httpRequest throws ApiError for every non-2xx, so generated functions return the
				// success body only — no status/error union for callers to narrow.
				fetch: { includeHttpResponseReturnType: false }
			}
		}
	}
});
