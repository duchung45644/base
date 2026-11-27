import { describe, expect, it } from 'vitest';
import {
	foldText,
	isEmptyFilter,
	matchDateRange,
	matchNumberRange,
	matchText,
	matchValues,
	setFilter,
	toFacetKey
} from './columnFilters.ts';
import { keepWithAncestors } from './filterContext.ts';

describe('filter kinds', () => {
	it('values: the empty key stands for no value', () => {
		expect(matchValues('todo', ['todo', 'done'])).toBe(true);
		expect(matchValues(undefined, [''])).toBe(true);
		expect(matchValues('doing', ['todo'])).toBe(false);
		expect(toFacetKey(null)).toBe('');
	});

	it('text: contains, ignoring case and accents', () => {
		expect(foldText('Bình Đông')).toBe('binh dong');
		expect(matchText('Nguyễn Văn Bình', 'binh')).toBe(true);
		expect(matchText('Work item 0001', '  ITEM 00 ')).toBe(true);
		expect(matchText(undefined, 'a')).toBe(false);
	});

	it('dateRange: inclusive bounds, either may be open', () => {
		const day = new Date(2026, 10, 15);
		expect(matchDateRange(day, { from: '2026-11-15' })).toBe(true);
		expect(matchDateRange(day, { to: '2026-11-14' })).toBe(false);
		expect(matchDateRange('2026-11-20T10:00:00Z', { from: '2026-11-01', to: '2026-11-30' })).toBe(
			true
		);
		expect(matchDateRange(null, { from: '2026-11-01' })).toBe(false);
	});

	it('numberRange: inclusive bounds; an empty value never matches', () => {
		expect(matchNumberRange(5, { min: 5, max: 8 })).toBe(true);
		expect(matchNumberRange(9, { max: 8 })).toBe(false);
		expect(matchNumberRange(null, { min: 0 })).toBe(false);
	});
});

describe('setFilter', () => {
	it('adds, replaces in place, and removes an empty filter', () => {
		const one = setFilter([], 'status', ['todo']);
		const two = setFilter(one, 'title', 'x');
		expect(setFilter(two, 'status', ['done'])).toEqual([
			{ columnId: 'status', value: ['done'] },
			{ columnId: 'title', value: 'x' }
		]);
		expect(setFilter(two, 'status', [])).toEqual([{ columnId: 'title', value: 'x' }]);
		expect(isEmptyFilter({ from: '', to: undefined })).toBe(true);
	});
});

describe('keepWithAncestors', () => {
	it('keeps the ancestors of a match as context, not its other children', () => {
		const rows = ['a', 'a.1', 'a.1.1', 'a.2', 'b'].map((id) => ({ id }));
		const parentOf = new Map([
			['a.1', 'a'],
			['a.1.1', 'a.1'],
			['a.2', 'a']
		]);
		const kept = keepWithAncestors(rows, new Set(['a.1.1', 'b']), parentOf);
		expect(kept.map((row) => row.id)).toEqual(['a', 'a.1', 'a.1.1', 'b']);
	});
});
