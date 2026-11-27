import { describe, expect, it } from 'vitest';
import { keepMatched } from './filterContext.ts';

describe('keepMatched', () => {
	const model = new Map([
		['a', {}],
		['b', {}],
		['c', {}]
	]);

	it('drops ids the filters removed and ids shown only as context', () => {
		expect(keepMatched(['a', 'b', 'gone'], model, new Set(['b']))).toEqual(['a']);
	});

	it('returns the same array when nothing is dropped', () => {
		const selected = ['a', 'c'];
		expect(keepMatched(selected, model, new Set(['b']))).toBe(selected);
	});
});
