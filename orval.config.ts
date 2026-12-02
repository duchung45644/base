import { defineConfig } from 'orval';

// One project per backend service. Orval emits plain fetch functions, types and MSW mocks;
// query hooks are written by hand in features/*/api so every key goes through scopedKey().
const SHARED_OUTPUT = {
	client: 'fetch',
	mode: 'split',
	mock: true,
	clean: true,
	// Header parameters (If-Match, Idempotency-Key) become typed arguments, not hand-set headers.
	headers: true,
	override: {
		mutator: { path: './src/lib/api/transport/http.ts', name: 'httpRequest' },
		// httpRequest throws ApiError for every non-2xx, so generated functions return the
		// success body only — no status/error union for callers to narrow.
		fetch: { includeHttpResponseReturnType: false }
	}
} as const;

// The auth endpoints carry no bearer token and never retry through refresh (a wrong password is a
// 401 that must reach the screen), so the default mutator is httpRequestWithCookie. The few that
// do need the access token name httpRequest below.
const BEARER_MUTATOR = { path: './src/lib/api/transport/http.ts', name: 'httpRequest' };
const AUTH_OUTPUT = {
	...SHARED_OUTPUT,
	override: {
		...SHARED_OUTPUT.override,
		mutator: { path: './src/lib/api/transport/http.ts', name: 'httpRequestWithCookie' },
		operations: {
			deleteCurrentSession: { mutator: BEARER_MUTATOR },
			listMyWorkspaces: { mutator: BEARER_MUTATOR },
			setLastUsedWorkspace: { mutator: BEARER_MUTATOR },
			createWorkspace: { mutator: BEARER_MUTATOR },
			getSlugAvailability: { mutator: BEARER_MUTATOR }
		}
	}
} as const;

export default defineConfig({
	auth: {
		input: { target: './openapi/auth.json' },
		output: {
			...AUTH_OUTPUT,
			target: './src/lib/api/generated/auth/client.ts',
			schemas: './src/lib/api/generated/auth/model'
		}
	},
	task: {
		input: { target: './openapi/task.json' },
		output: {
			...SHARED_OUTPUT,
			target: './src/lib/api/generated/task/client.ts',
			schemas: './src/lib/api/generated/task/model'
		}
	},
	chat: {
		input: { target: './openapi/chat.json' },
		output: {
			...SHARED_OUTPUT,
			target: './src/lib/api/generated/chat/client.ts',
			schemas: './src/lib/api/generated/chat/model'
		}
	},
	spike: {
		input: { target: './openapi/spike.json' },
		output: {
			...SHARED_OUTPUT,
			target: './src/lib/api/generated/spike/client.ts',
			schemas: './src/lib/api/generated/spike/model'
		}
	}
});
