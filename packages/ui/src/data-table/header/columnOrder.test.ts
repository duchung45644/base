import { describe, expect, it } from 'vitest';
import { gapPlace, neighbourPlace, placeColumn, resolveColumnOrder } from './columnOrder.ts';

describe('resolveColumnOrder', () => {
	it('keeps listed ids first, drops unknown ones and appends the rest', () => {
		expect(resolveColumnOrder(['c', 'x', 'a'], ['a', 'b', 'c'])).toEqual(['c', 'a', 'b']);
		expect(resolveColumnOrder([], ['a', 'b'])).toEqual(['a', 'b']);
	});
});

describe('placeColumn', () => {
	const order = ['a', 'b', 'c', 'd'];

	it('puts a column before or after another', () => {
		expect(placeColumn(order, 'd', { beforeId: 'b' })).toEqual(['a', 'd', 'b', 'c']);
		expect(placeColumn(order, 'a', { afterId: 'c' })).toEqual(['b', 'c', 'a', 'd']);
	});

	it('leaves the order alone for an unknown anchor or the column itself', () => {
		expect(placeColumn(order, 'a', { beforeId: 'zz' })).toBe(order);
		expect(placeColumn(order, 'a', { afterId: 'a' })).toBe(order);
	});
});

describe('neighbourPlace and gapPlace', () => {
	const movable = ['b', 'c', 'd'];

	it('steps one movable column left or right, none past the ends', () => {
		expect(neighbourPlace(movable, 'c', 'left')).toEqual({ beforeId: 'b' });
		expect(neighbourPlace(movable, 'c', 'right')).toEqual({ afterId: 'd' });
		expect(neighbourPlace(movable, 'b', 'left')).toBeUndefined();
		expect(neighbourPlace(movable, 'd', 'right')).toBeUndefined();
	});

	it('turns a drop gap into a place', () => {
		expect(gapPlace(movable, 0)).toEqual({ beforeId: 'b' });
		expect(gapPlace(movable, 3)).toEqual({ afterId: 'd' });
		expect(gapPlace([], 0)).toBeUndefined();
	});
});
