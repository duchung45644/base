import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { REFRESH_TIMEOUT_MS, refreshAccessToken } from './auth.ts';

// A backend that never answers: the request only ends when the caller aborts it.
function hangingFetch(): typeof fetch {
	return (_input, init) =>
		new Promise((_resolve, reject) => {
			init?.signal?.addEventListener('abort', () =>
				reject(new DOMException('aborted', 'AbortError'))
			);
		});
}

describe('refreshAccessToken', () => {
	beforeEach(() => {
		vi.useFakeTimers();
	});
	afterEach(() => {
		vi.useRealTimers();
		vi.unstubAllGlobals();
	});

	it('gives up on an unreachable backend and reports no session', async () => {
		vi.stubGlobal('fetch', vi.fn(hangingFetch()));
		const result = refreshAccessToken();
		await vi.advanceTimersByTimeAsync(REFRESH_TIMEOUT_MS);
		await expect(result).resolves.toBeNull();
	});

	it('can refresh again after a timeout instead of sharing the dead attempt', async () => {
		const fetchMock = vi.fn(hangingFetch());
		vi.stubGlobal('fetch', fetchMock);
		const first = refreshAccessToken();
		await vi.advanceTimersByTimeAsync(REFRESH_TIMEOUT_MS);
		await first;
		const second = refreshAccessToken();
		await vi.advanceTimersByTimeAsync(REFRESH_TIMEOUT_MS);
		await second;
		expect(fetchMock).toHaveBeenCalledTimes(2);
	});

	it('returns the access token when the backend answers in time', async () => {
		vi.stubGlobal(
			'fetch',
			vi.fn(async () => new Response(JSON.stringify({ accessToken: 'tok' }), { status: 200 }))
		);
		await expect(refreshAccessToken()).resolves.toBe('tok');
	});
});
