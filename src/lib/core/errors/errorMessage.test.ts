import { describe, expect, it } from 'vitest';
import { ApiError } from '../../api/transport/http.ts';
import { overwriteGetLocale, type Locale } from '../i18n/paraglide/runtime.js';
import { formatErrorMessage } from './errorMessage.ts';

// Tests run in Node, where the localStorage strategy has nowhere to store a choice.
const useLocale = (locale: Locale) => overwriteGetLocale(() => locale);

describe('formatErrorMessage', () => {
	it('maps a known backend code to the current locale', () => {
		useLocale('en');
		expect(formatErrorMessage(new ApiError(404, 'TASK_NOT_FOUND'))).toBe(
			'This task was not found; it may have been deleted.'
		);
		useLocale('vi');
		expect(formatErrorMessage(new ApiError(404, 'TASK_NOT_FOUND'))).toBe(
			'Không tìm thấy công việc này, có thể nó đã bị xoá.'
		);
	});

	it('falls back to one generic sentence for unknown codes and non-API errors', () => {
		useLocale('en');
		expect(formatErrorMessage(new ApiError(500, 'SOMETHING_NEW'))).toBe(
			'Something went wrong. Please try again.'
		);
		expect(formatErrorMessage(new TypeError('network'))).toBe(
			'Something went wrong. Please try again.'
		);
	});
});
