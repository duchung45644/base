import { afterEach, describe, expect, it } from 'vitest';
import { overwriteGetLocale } from './paraglide/runtime.js';
import {
	formatDate,
	formatDayMonth,
	formatFileSize,
	formatNumber,
	formatTime,
	getDatePattern
} from './format.ts';

const DAY = new Date(2026, 10, 27, 14, 5);
let locale: 'vi' | 'en' = 'vi';
overwriteGetLocale(() => locale);

afterEach(() => (locale = 'vi'));

describe('format', () => {
	it('writes dates in the active language', () => {
		expect(formatDate(DAY)).toBe('27/11/2026');
		locale = 'en';
		expect(formatDate(DAY)).toBe('11/27/2026');
	});

	it('writes day and month without the year, with the same separator as formatDate', () => {
		expect(formatDayMonth(DAY)).toBe('27/11');
		locale = 'en';
		expect(formatDayMonth(DAY)).toBe('11/27');
	});

	it('follows a language change for the same options (no stale formatter)', () => {
		expect(formatNumber(1234.5)).toBe('1.234,5');
		locale = 'en';
		expect(formatNumber(1234.5)).toBe('1,234.5');
	});

	it('gives an empty time for 0', () => {
		expect(formatTime(0)).toBe('');
		expect(formatTime(DAY)).toBe('14:05');
	});

	it('gives the typed-date pattern of the app language, not the browser', () => {
		expect(getDatePattern()).toBe('dd/mm/yyyy');
		locale = 'en';
		expect(getDatePattern()).toBe('mm/dd/yyyy');
	});

	it('writes file sizes in binary units with the language decimal mark', () => {
		expect(formatFileSize(532)).toBe('532 B');
		expect(formatFileSize(1536 * 1024)).toBe('1,5 MB');
		locale = 'en';
		expect(formatFileSize(1536 * 1024)).toBe('1.5 MB');
		expect(formatFileSize(5 * 1024 ** 3)).toBe('5 GB');
	});
});
