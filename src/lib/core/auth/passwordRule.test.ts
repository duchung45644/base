import { describe, expect, it } from 'vitest';
import { isStrongPassword } from './passwordRule.ts';

describe('isStrongPassword', () => {
	it('accepts a password with every required kind of character', () => {
		expect(isStrongPassword('Password1!')).toBe(true);
	});

	it.each([
		['too short', 'Pa1!'],
		['no uppercase letter', 'password1!'],
		['no lowercase letter', 'PASSWORD1!'],
		['no digit', 'Password!!'],
		['no special character', 'Password12']
	])('rejects a password with %s', (_name, password) => {
		expect(isStrongPassword(password)).toBe(false);
	});

	it('rejects a password longer than 64 characters', () => {
		expect(isStrongPassword(`Aa1!${'x'.repeat(61)}`)).toBe(false);
		expect(isStrongPassword(`Aa1!${'x'.repeat(60)}`)).toBe(true);
	});

	it('counts accented letters as letters, not as special characters', () => {
		expect(isStrongPassword('Mậtkhẩu123')).toBe(false);
		expect(isStrongPassword('Mậtkhẩu123!')).toBe(true);
	});
});
