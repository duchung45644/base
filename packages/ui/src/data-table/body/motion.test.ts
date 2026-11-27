import { describe, expect, it } from 'vitest';
import { isReordered } from './motion.ts';

describe('isReordered', () => {
	it('is true when shared ids changed order', () => {
		expect(isReordered(['a', 'b', 'c'], ['b', 'a', 'c'])).toBe(true);
		expect(isReordered(['a', 'b', 'c'], ['c', 'b'])).toBe(true);
	});

	it('is false for adds, removes and the same order', () => {
		expect(isReordered(['a', 'b', 'c'], ['a', 'c'])).toBe(false);
		expect(isReordered(['a', 'c'], ['a', 'b', 'c'])).toBe(false);
		expect(isReordered([], ['a', 'b'])).toBe(false);
		expect(isReordered(['a', 'b'], ['a', 'b'])).toBe(false);
	});
});
