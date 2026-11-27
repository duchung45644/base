// Typed dates in the user's order. The library may not use Intl (the app owns formatting), so
// the app hands over a pattern — 'dd/mm/yyyy' in Vietnamese, 'mm/dd/yyyy' in English — and
// these pure functions turn text into an ISO date (YYYY-MM-DD, as DataTable's date editor) and back.
import { CalendarDate } from '@internationalized/date';

type DatePart = 'day' | 'month' | 'year';

export type ParsedDate = { ok: true; value: string | null } | { ok: false };

const TOKENS: Record<string, DatePart> = { d: 'day', m: 'month', y: 'year' };

/** The order of day, month and year in a pattern such as 'dd/mm/yyyy'. */
function listPatternOrder(pattern: string): DatePart[] {
	const order = (pattern.toLowerCase().match(/[dmy]+/g) ?? []).map((token) => TOKENS[token[0]]);
	return order.length === 3 && new Set(order).size === 3 ? order : ['day', 'month', 'year'];
}

function findSeparator(pattern: string): string {
	return pattern.match(/[^dmy]/i)?.[0] ?? '/';
}

const pad = (value: number, width: number) => String(value).padStart(width, '0');

/** '2026-11-27' → '27/11/2026' for 'dd/mm/yyyy'. Empty for null or a value that is not ISO. */
export function formatDateText(iso: string | null | undefined, pattern: string): string {
	const match = iso?.match(/^(\d{4})-(\d{2})-(\d{2})$/);
	if (!match) return '';
	const parts: Record<DatePart, string> = { year: match[1], month: match[2], day: match[3] };
	return listPatternOrder(pattern)
		.map((part) => parts[part])
		.join(findSeparator(pattern));
}

/** A real calendar date, or null (31/02, month 13…). */
function buildIsoDate(year: number, month: number, day: number): string | null {
	if (month < 1 || month > 12 || day < 1 || year < 1000 || year > 9999) return null;
	const date = new CalendarDate(year, month, 1);
	if (day > date.calendar.getDaysInMonth(date)) return null;
	return `${pad(year, 4)}-${pad(month, 2)}-${pad(day, 2)}`;
}

function splitGroups(text: string, order: DatePart[]): string[] {
	const groups = text.split(/[\s./-]+/).filter(Boolean);
	if (groups.length !== 1 || !/^\d{8}$/.test(groups[0])) return groups;
	// Digits only, as people type on a phone: 27112026 → 27 / 11 / 2026 in the pattern's order.
	let rest = groups[0];
	return order.map((part) => {
		const width = part === 'year' ? 4 : 2;
		const piece = rest.slice(0, width);
		rest = rest.slice(width);
		return piece;
	});
}

/**
 * Reads what a person typed: '27/11/2026', '27-11-26', '1.2.2026', '27112026', or an ISO date
 * '2026-11-27' (a four-digit first group is always the year). Empty text is a valid "no date".
 */
export function parseDateText(text: string, pattern: string): ParsedDate {
	const trimmed = text.trim();
	if (!trimmed) return { ok: true, value: null };
	const order = listPatternOrder(pattern);
	const groups = splitGroups(trimmed, order);
	if (groups.length !== 3 || groups.some((group) => !/^\d+$/.test(group))) return { ok: false };
	const yearFirst = groups[0].length === 4;
	const parts = yearFirst ? (['year', 'month', 'day'] as const) : order;
	const values = Object.fromEntries(parts.map((part, index) => [part, groups[index]])) as Record<
		DatePart,
		string
	>;
	if (values.day.length > 2 || values.month.length > 2) return { ok: false };
	if (values.year.length !== 2 && values.year.length !== 4) return { ok: false };
	const year = Number(values.year) + (values.year.length === 2 ? 2000 : 0);
	const value = buildIsoDate(year, Number(values.month), Number(values.day));
	return value ? { ok: true, value } : { ok: false };
}

/** Where an ISO date falls against inclusive ISO bounds. */
export function findBoundViolation(
	iso: string,
	min: string | undefined,
	max: string | undefined
): 'min' | 'max' | null {
	if (min && iso < min) return 'min';
	if (max && iso > max) return 'max';
	return null;
}
