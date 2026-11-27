// What each header filter kind keeps. Pure, so every rule is unit-tested; createDataTable hands
// these to TanStack's column filtering as filterFns.
import type { ColumnFilterKind, ColumnFilterRule, ColumnFilterValue } from '../dataTable.types.ts';

type Cell = unknown;

/** The key a value is listed under in a 'values' filter; '' stands for "no value". */
export function toFacetKey(value: Cell): string {
	if (value === null || value === undefined) return '';
	if (value instanceof Date) return toDateKey(value) ?? '';
	return String(value);
}

/** Case and accent insensitive, so "binh" finds "Bình". */
export function foldText(text: string): string {
	return text
		.normalize('NFD')
		.replace(/\p{Diacritic}/gu, '')
		.replace(/đ/g, 'd')
		.replace(/Đ/g, 'D')
		.toLowerCase();
}

/** A date (or an ISO string) as YYYY-MM-DD in local time; undefined when it is not one. */
export function toDateKey(value: Cell): string | undefined {
	if (value instanceof Date) {
		if (Number.isNaN(value.getTime())) return undefined;
		const pad = (n: number) => String(n).padStart(2, '0');
		return `${value.getFullYear()}-${pad(value.getMonth() + 1)}-${pad(value.getDate())}`;
	}
	if (typeof value === 'string' && /^\d{4}-\d{2}-\d{2}/.test(value)) return value.slice(0, 10);
	return undefined;
}

export function matchValues(value: Cell, selected: string[]): boolean {
	return selected.includes(toFacetKey(value));
}

export function matchText(value: Cell, query: string): boolean {
	return foldText(toFacetKey(value)).includes(foldText(query.trim()));
}

export function matchDateRange(value: Cell, range: { from?: string; to?: string }): boolean {
	const key = toDateKey(value);
	if (key === undefined) return false;
	return (!range.from || key >= range.from) && (!range.to || key <= range.to);
}

export function matchNumberRange(value: Cell, range: { min?: number; max?: number }): boolean {
	if (value === null || value === undefined || value === '') return false;
	const number = Number(value);
	if (Number.isNaN(number)) return false;
	return (
		(range.min === undefined || number >= range.min) &&
		(range.max === undefined || number <= range.max)
	);
}

/** A filter that keeps every row: it is dropped from the state instead of being stored. */
export function isEmptyFilter(value: ColumnFilterValue | undefined): boolean {
	if (value === undefined) return true;
	if (Array.isArray(value)) return value.length === 0;
	if (typeof value === 'string') return value.trim() === '';
	return Object.values(value).every((bound) => bound === undefined || bound === '');
}

/** Sets (or with an empty value, removes) one column's filter, keeping the others in order. */
export function setFilter(
	rules: ColumnFilterRule[],
	columnId: string,
	value: ColumnFilterValue | undefined
): ColumnFilterRule[] {
	const rest = rules.filter((rule) => rule.columnId !== columnId);
	if (isEmptyFilter(value) || value === undefined) return rest;
	const index = rules.findIndex((rule) => rule.columnId === columnId);
	const next = { columnId, value };
	if (index < 0) return [...rest, next];
	return [...rest.slice(0, index), next, ...rest.slice(index)];
}

interface ValueRow {
	getValue: (columnId: string) => unknown;
}

const byValue =
	<T>(match: (value: Cell, filter: T) => boolean) =>
	(row: ValueRow, columnId: string, filter: T) =>
		match(row.getValue(columnId), filter);

/** TanStack filterFns, registered under the names FILTER_FN_BY_KIND gives each kind. */
export const dataTableFilterFns = {
	dtValues: byValue(matchValues),
	dtText: byValue(matchText),
	dtDateRange: byValue(matchDateRange),
	dtNumberRange: byValue(matchNumberRange)
};

export const FILTER_FN_BY_KIND = {
	values: 'dtValues',
	text: 'dtText',
	dateRange: 'dtDateRange',
	numberRange: 'dtNumberRange'
} as const satisfies Record<ColumnFilterKind, keyof typeof dataTableFilterFns>;
