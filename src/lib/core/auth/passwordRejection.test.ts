import { describe, expect, it } from 'vitest';
import { ApiError } from '../../api/transport/http.ts';
import { passwordRejectionMessage } from './passwordRejection.ts';

function apiError(code: string): ApiError {
	return new ApiError(422, code, undefined, 'password');
}

describe('passwordRejectionMessage', () => {
	it.each([
		'PASSWORD_BAD_LENGTH',
		'PASSWORD_REPEATED_CHARACTER',
		'PASSWORD_SEQUENCE',
		'PASSWORD_KEYBOARD_RUN',
		'PASSWORD_TOO_COMMON',
		'PASSWORD_CONTAINS_PERSONAL_INFO'
	])('has its own sentence for %s', (code) => {
		expect(passwordRejectionMessage(apiError(code))).toEqual(expect.any(String));
	});

	it('gives a different sentence for each rule', () => {
		const sentences = new Set(
			['PASSWORD_TOO_COMMON', 'PASSWORD_SEQUENCE', 'PASSWORD_BAD_LENGTH'].map((code) =>
				passwordRejectionMessage(apiError(code))
			)
		);
		expect(sentences.size).toBe(3);
	});

	it('returns null for an error about something else', () => {
		expect(passwordRejectionMessage(apiError('CONFLICT'))).toBeNull();
		expect(passwordRejectionMessage(new Error('boom'))).toBeNull();
	});
});
