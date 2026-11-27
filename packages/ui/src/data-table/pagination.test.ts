import { describe, expect, it } from 'vitest';
import {
	buildPageList,
	buildPageRange,
	buildPageWindow,
	clampPageIndex,
	slicePage
} from './pagination.ts';

describe('buildPageList', () => {
	it('lists every page when there are 7 or fewer', () => {
		expect(buildPageList(0, 1)).toEqual([0]);
		expect(buildPageList(3, 7)).toEqual([0, 1, 2, 3, 4, 5, 6]);
	});

	it('keeps the first and last page and puts gaps around the current one', () => {
		expect(buildPageList(0, 20)).toEqual([0, 1, 2, 3, 4, 'gap', 19]);
		expect(buildPageList(10, 20)).toEqual([0, 'gap', 9, 10, 11, 'gap', 19]);
		expect(buildPageList(19, 20)).toEqual([0, 'gap', 15, 16, 17, 18, 19]);
		expect(buildPageList(16, 20)).toEqual([0, 'gap', 15, 16, 17, 18, 19]);
	});

	it('never shows more than 7 entries', () => {
		for (let index = 0; index < 50; index++)
			expect(buildPageList(index, 50).length).toBeLessThanOrEqual(7);
	});
});

describe('buildPageRange', () => {
	it('gives the 1-based rows on the page', () => {
		expect(buildPageRange({ pageIndex: 1, pageSize: 25 }, 300)).toEqual({ from: 26, to: 50 });
		expect(buildPageRange({ pageIndex: 11, pageSize: 25 }, 290)).toEqual({ from: 276, to: 290 });
	});

	it('is 0–0 without rows and clamps a page past the end', () => {
		expect(buildPageRange({ pageIndex: 0, pageSize: 25 }, 0)).toEqual({ from: 0, to: 0 });
		expect(buildPageRange({ pageIndex: 9, pageSize: 25 }, 30)).toEqual({ from: 26, to: 30 });
		expect(clampPageIndex(-1, 30, 25)).toBe(0);
	});
});

describe('slicePage', () => {
	const rows = ['a', 'a1', 'a2', 'b', 'c', 'c1'];
	const parentOf = new Map([
		['a1', 'a'],
		['a2', 'a'],
		['c1', 'c']
	]);
	const id = (row: string) => row;

	it('pages top-level rows and keeps children with their parent', () => {
		expect(slicePage(rows, id, parentOf, { pageIndex: 0, pageSize: 2 })).toEqual({
			rows: ['a', 'a1', 'a2', 'b'],
			total: 3
		});
		expect(slicePage(rows, id, parentOf, { pageIndex: 1, pageSize: 2 }).rows).toEqual(['c', 'c1']);
	});

	it('returns every row without pagination', () => {
		expect(slicePage(rows, id, parentOf, undefined)).toEqual({ rows, total: 3 });
	});
});

describe('buildPageWindow', () => {
	it('is empty when the table is not paged', () => {
		expect(buildPageWindow(undefined, 500)).toEqual({ total: 0, pageIndex: 0, offset: 0 });
	});

	it('offsets row numbers by the rows on earlier pages', () => {
		expect(buildPageWindow({ pageIndex: 2, pageSize: 50 }, 500)).toEqual({
			total: 500,
			pageIndex: 2,
			offset: 100
		});
	});

	it('moves a page past the end back to the last page when the total shrinks', () => {
		expect(buildPageWindow({ pageIndex: 11, pageSize: 25 }, 250)).toEqual({
			total: 250,
			pageIndex: 9,
			offset: 225
		});
	});
});
