import { describe, expect, it } from 'vitest';
import { formatContrastLevel, getContrastRatio, getRelativeLuminance } from './contrast.ts';

describe('contrast', () => {
	it('gives 21:1 for black on white, either order', () => {
		expect(getContrastRatio([0, 0, 0], [255, 255, 255])).toBeCloseTo(21, 5);
		expect(getContrastRatio([255, 255, 255], [0, 0, 0])).toBeCloseTo(21, 5);
	});

	it('gives 1:1 for the same colour', () => {
		expect(getContrastRatio([120, 30, 200], [120, 30, 200])).toBe(1);
	});

	it('matches the WCAG reference for mid grey 119 on white (≈ 4.48)', () => {
		expect(getContrastRatio([119, 119, 119], [255, 255, 255])).toBeCloseTo(4.48, 2);
		expect(getRelativeLuminance([255, 255, 255])).toBe(1);
	});

	it('names the WCAG level', () => {
		expect(formatContrastLevel(7.1)).toBe('AAA');
		expect(formatContrastLevel(4.5)).toBe('AA');
		expect(formatContrastLevel(3.2)).toBe('AA large');
		expect(formatContrastLevel(2)).toBe('fail');
	});
});
