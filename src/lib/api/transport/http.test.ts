import { http, HttpResponse } from 'msw';
import { setupServer } from 'msw/node';
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { ApiError, configureHttp, httpRequest, httpRequestWithCookie } from './http.ts';

const BASE = 'http://api.test';
const server = setupServer();

beforeAll(() => server.listen({ onUnhandledFrame: 'error' }));
afterEach(() => server.resetHandlers());
afterAll(() => server.close());

function respondOnlyTo(validToken: string) {
	server.use(
		http.get(`${BASE}/thing`, ({ request }) =>
			request.headers.get('Authorization') === `Bearer ${validToken}`
				? HttpResponse.json({ ok: true })
				: HttpResponse.json({ error: 'UNAUTHENTICATED', message: 'x' }, { status: 401 })
		)
	);
}

describe('httpRequest', () => {
	it('refreshes once on 401 and retries with the new token', async () => {
		respondOnlyTo('fresh');
		const refresh = vi.fn().mockResolvedValue('fresh');
		configureHttp({ getToken: () => 'stale', refresh, onAuthFail: vi.fn() });

		await expect(httpRequest(`${BASE}/thing`)).resolves.toEqual({ ok: true });
		expect(refresh).toHaveBeenCalledTimes(1);
	});

	it('ends the session when refresh fails', async () => {
		respondOnlyTo('never');
		const onAuthFail = vi.fn();
		configureHttp({
			getToken: () => 'stale',
			refresh: vi.fn().mockResolvedValue(null),
			onAuthFail
		});

		await expect(httpRequest(`${BASE}/thing`)).rejects.toMatchObject({
			status: 401,
			code: 'UNAUTHENTICATED'
		});
		expect(onAuthFail).toHaveBeenCalledTimes(1);
	});

	it('turns an error body into ApiError with the machine code', async () => {
		server.use(
			http.get(`${BASE}/thing`, () =>
				HttpResponse.json({ error: 'TASK_NOT_FOUND', message: 'x' }, { status: 404 })
			)
		);
		configureHttp({ getToken: () => 't', refresh: vi.fn(), onAuthFail: vi.fn() });

		const error = await httpRequest(`${BASE}/thing`).catch((e: unknown) => e);
		expect(error).toBeInstanceOf(ApiError);
		expect(error).toMatchObject({ status: 404, code: 'TASK_NOT_FOUND' });
	});

	it('uses UNKNOWN when the error body has no code', async () => {
		server.use(http.get(`${BASE}/thing`, () => new HttpResponse('oops', { status: 500 })));
		configureHttp({ getToken: () => 't', refresh: vi.fn(), onAuthFail: vi.fn() });

		await expect(httpRequest(`${BASE}/thing`)).rejects.toMatchObject({
			status: 500,
			code: 'UNKNOWN'
		});
	});

	it('reads Retry-After seconds into the error', async () => {
		server.use(
			http.get(`${BASE}/thing`, () =>
				HttpResponse.json(
					{ error: 'RATE_LIMITED', message: 'x' },
					{ status: 429, headers: { 'Retry-After': '30' } }
				)
			)
		);
		configureHttp({ getToken: () => 't', refresh: vi.fn(), onAuthFail: vi.fn() });

		await expect(httpRequest(`${BASE}/thing`)).rejects.toMatchObject({
			code: 'RATE_LIMITED',
			retryAfterSeconds: 30
		});
	});

	it('reads the field a VALIDATION_FAILED is about into the error', async () => {
		server.use(
			http.post(`${BASE}/thing`, () =>
				HttpResponse.json(
					{ error: 'VALIDATION_FAILED', message: 'x', field: 'password' },
					{ status: 422 }
				)
			)
		);
		configureHttp({ getToken: () => 't', refresh: vi.fn(), onAuthFail: vi.fn() });

		await expect(httpRequest(`${BASE}/thing`, { method: 'POST' })).rejects.toMatchObject({
			code: 'VALIDATION_FAILED',
			field: 'password'
		});
	});

	it('has no field for an error that is not about one', async () => {
		server.use(
			http.get(`${BASE}/thing`, () =>
				HttpResponse.json({ error: 'RATE_LIMITED', message: 'x' }, { status: 429 })
			)
		);
		configureHttp({ getToken: () => 't', refresh: vi.fn(), onAuthFail: vi.fn() });

		await expect(httpRequest(`${BASE}/thing`)).rejects.toMatchObject({ field: null });
	});

	it.each([202, 204])('treats an empty %i answer as success with no body', async (status) => {
		server.use(http.post(`${BASE}/thing`, () => new HttpResponse(null, { status })));
		configureHttp({ getToken: () => 't', refresh: vi.fn(), onAuthFail: vi.fn() });

		await expect(httpRequest(`${BASE}/thing`, { method: 'POST' })).resolves.toBeUndefined();
		await expect(
			httpRequestWithCookie(`${BASE}/thing`, { method: 'POST' })
		).resolves.toBeUndefined();
	});
});
