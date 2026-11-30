import { describe, expect, it } from 'vitest';
import { ApiError } from '../../api/transport/http.ts';
import { shouldRetryQuery } from './queryClient.ts';

describe('shouldRetryQuery', () => {
	it('gives up at once on a 4xx answer', () => {
		expect(shouldRetryQuery(0, new ApiError(404, 'WORKSPACE_NOT_FOUND'))).toBe(false);
	});

	it('retries server and network failures up to three times', () => {
		expect(shouldRetryQuery(0, new ApiError(500, 'INTERNAL'))).toBe(true);
		expect(shouldRetryQuery(2, new TypeError('Failed to fetch'))).toBe(true);
		expect(shouldRetryQuery(3, new TypeError('Failed to fetch'))).toBe(false);
	});
});
