import { describe, expect, it } from 'vitest';
import { ApiError } from '../../api/transport/http.ts';
import { isExpectedFailure } from './monitoring.ts';

describe('isExpectedFailure', () => {
	it('treats backend answers below 500 as expected', () => {
		expect(isExpectedFailure(new ApiError(404, 'TASK_NOT_FOUND'))).toBe(true);
		expect(isExpectedFailure(new ApiError(401, 'UNAUTHENTICATED'))).toBe(true);
	});

	it('reports server errors and anything that is not an ApiError', () => {
		expect(isExpectedFailure(new ApiError(500, 'UNKNOWN'))).toBe(false);
		expect(isExpectedFailure(new TypeError('x is undefined'))).toBe(false);
	});
});
