import { describe, expect, it } from 'vitest';
import { hasAcceptablePasswordLength } from './passwordRule.ts';

describe('hasAcceptablePasswordLength', () => {
	it('accepts 8 to 128 characters', () => {
		expect(hasAcceptablePasswordLength('a'.repeat(8))).toBe(true);
		expect(hasAcceptablePasswordLength('a'.repeat(128))).toBe(true);
	});

	it('rejects fewer than 8 and more than 128 characters', () => {
		expect(hasAcceptablePasswordLength('a'.repeat(7))).toBe(false);
		expect(hasAcceptablePasswordLength('a'.repeat(129))).toBe(false);
	});

	it('counts an accented letter as one character', () => {
		expect(hasAcceptablePasswordLength('Mậtkhẩu')).toBe(false);
		expect(hasAcceptablePasswordLength('Mậtkhẩu1')).toBe(true);
	});

	it('does not demand any kind of character, only length', () => {
		expect(hasAcceptablePasswordLength('con-meo-ngoi-tren-mai-nha')).toBe(true);
	});
});
