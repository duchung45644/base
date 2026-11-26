import { describe, expect, it } from 'vitest';
import { buildGridTemplate, buildPinnedStyle } from './layout.ts';

describe('buildGridTemplate', () => {
	it('adds the checkbox and actions columns only when used', () => {
		expect(buildGridTemplate([120, 80], true, true)).toBe('40px 120px 80px 44px');
		expect(buildGridTemplate([120], false, false)).toBe('120px');
	});
});

describe('buildPinnedStyle', () => {
	it('offsets a pinned column past the checkbox column', () => {
		expect(buildPinnedStyle(0, true)).toContain('left: 40px');
		expect(buildPinnedStyle(120, false)).toContain('left: 120px');
		expect(buildPinnedStyle(false, true)).toBe('');
	});
});
