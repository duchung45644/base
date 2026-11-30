// Dates, times and numbers in the user's language. The one place Intl is used (lint-enforced):
// each call reads the active locale, so a formatted value in a template follows a language
// change like a message does, and a formatter is never built once and left in the old language.
import { getLocale } from './paraglide/runtime.js';

const cache = new Map<string, Intl.DateTimeFormat | Intl.NumberFormat>();

function cached<T extends Intl.DateTimeFormat | Intl.NumberFormat>(
	kind: 'date' | 'number',
	options: object,
	build: (locale: string) => T
): T {
	const locale = getLocale();
	const key = `${kind}|${locale}|${JSON.stringify(options)}`;
	let formatter = cache.get(key) as T | undefined;
	if (!formatter) cache.set(key, (formatter = build(locale)));
	return formatter;
}

const DATE: Intl.DateTimeFormatOptions = { day: '2-digit', month: '2-digit', year: 'numeric' };
const TIME: Intl.DateTimeFormatOptions = { hour: '2-digit', minute: '2-digit' };

function formatWith(value: Date | number, options: Intl.DateTimeFormatOptions): string {
	return cached('date', options, (locale) => new Intl.DateTimeFormat(locale, options)).format(
		value
	);
}

/** 27/11/2026 in Vietnamese, 11/27/2026 in English. */
export function formatDate(value: Date | number, options: Intl.DateTimeFormatOptions = DATE) {
	return formatWith(value, options);
}

/**
 * The date without its year, written like formatDate: 27/11 in Vietnamese, 11/27 in English
 * (Intl's own day-month form in Vietnamese uses a hyphen, which the old app never did).
 */
export function formatDayMonth(value: Date | number): string {
	const parts = cached(
		'date',
		DATE,
		(locale) => new Intl.DateTimeFormat(locale, DATE)
	).formatToParts(value);
	const yearAt = parts.findIndex((part) => part.type === 'year');
	// Drop the year and the separator that leads to it (or follows it, when the year comes first).
	const dropped = new Set([yearAt, yearAt > 0 ? yearAt - 1 : yearAt + 1]);
	return parts
		.filter((_, index) => !dropped.has(index))
		.map((part) => part.value)
		.join('');
}

const PATTERN_TOKENS: Partial<Record<Intl.DateTimeFormatPartTypes, string>> = {
	day: 'dd',
	month: 'mm',
	year: 'yyyy'
};

/**
 * How a date is typed in the user's language — 'dd/mm/yyyy' in Vietnamese, 'mm/dd/yyyy' in
 * English — read from the same formatter as formatDate, so typing and display always agree.
 * From the app's locale, never the browser's.
 */
export function getDatePattern(): string {
	const parts = cached('date', DATE, (locale) => new Intl.DateTimeFormat(locale, DATE));
	return parts
		.formatToParts(new Date(2000, 10, 22))
		.map((part) => PATTERN_TOKENS[part.type] ?? part.value)
		.join('');
}

/** Wall-clock time, 14:05. Empty for 0 (never). */
export function formatTime(value: Date | number): string {
	return value ? formatWith(value, TIME) : '';
}

export function formatDateTime(value: Date | number): string {
	return formatWith(value, { ...DATE, ...TIME });
}

export function formatNumber(value: number, options: Intl.NumberFormatOptions = {}): string {
	return cached('number', options, (locale) => new Intl.NumberFormat(locale, options)).format(
		value
	);
}

const FILE_SIZE_UNITS = ['B', 'KB', 'MB', 'GB', 'TB'];

/** 532 B, 1.5 MB (1,5 MB in Vietnamese): powers of 1024, one decimal from KB on. */
export function formatFileSize(bytes: number): string {
	let size = bytes;
	let unit = 0;
	while (size >= 1024 && unit < FILE_SIZE_UNITS.length - 1) {
		size /= 1024;
		unit++;
	}
	return `${formatNumber(size, { maximumFractionDigits: unit === 0 ? 0 : 1 })} ${FILE_SIZE_UNITS[unit]}`;
}
