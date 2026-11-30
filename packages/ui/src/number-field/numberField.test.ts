import { describe, expect, it } from 'vitest';
import { clampNumber, parseNumber, stepNumber } from './numberField.ts';

describe('parseNumber', () => {
	it('reads a dot or a comma as the decimal separator', () => {
		expect(parseNumber('1.5')).toBe(1.5);
		expect(parseNumber('1,5')).toBe(1.5);
		expect(parseNumber(' -12 ')).toBe(-12);
	});

	it('rejects text that is not a number instead of guessing', () => {
		expect(parseNumber('')).toBeNull();
		expect(parseNumber('abc')).toBeNull();
		expect(parseNumber('1.2.3')).toBeNull();
		expect(parseNumber('12abc')).toBeNull();
	});
});

describe('clampNumber', () => {
	it('keeps the value inside min and max, either of which may be missing', () => {
		expect(clampNumber(120, { min: 0, max: 100 })).toBe(100);
		expect(clampNumber(-5, { min: 0 })).toBe(0);
		expect(clampNumber(7, {})).toBe(7);
	});
});

describe('stepNumber', () => {
	it('moves by the step and stays inside the bounds', () => {
		expect(stepNumber(5, 1, { step: 1, min: 0, max: 10 })).toBe(6);
		expect(stepNumber(10, 1, { step: 1, min: 0, max: 10 })).toBe(10);
		expect(stepNumber(0, -1, { step: 1, min: 0 })).toBe(0);
	});

	it('from off the grid, goes to the next grid value in the direction pressed', () => {
		expect(stepNumber(7, 1, { step: 5, min: 0 })).toBe(10);
		expect(stepNumber(8, 1, { step: 5, min: 0 })).toBe(10);
		expect(stepNumber(7, -1, { step: 5, min: 0 })).toBe(5);
		expect(stepNumber(1.5, 1, { step: 1, min: 0.5 })).toBe(2.5);
	});

	it('keeps decimal steps exact', () => {
		expect(stepNumber(0.2, 1, { step: 0.1 })).toBe(0.3);
		expect(stepNumber(0.3, -1, { step: 0.1 })).toBe(0.2);
	});

	it('starts an empty field from min, or 0', () => {
		expect(stepNumber(null, 1, { min: 3 })).toBe(4);
		expect(stepNumber(null, -1, {})).toBe(-1);
	});

	it('moves ten steps for a page key', () => {
		expect(stepNumber(0, 10, { step: 1, max: 100 })).toBe(10);
	});
});
