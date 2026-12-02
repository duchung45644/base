import { describe, expect, it } from 'vitest';
import { looksLikePhone, normalizePhone } from './phone.ts';

describe('normalizePhone', () => {
	it.each([
		['0901234567', '+84901234567'],
		['0901 234 567', '+84901234567'],
		['090.123.4567', '+84901234567'],
		['(090) 123-4567', '+84901234567'],
		['84901234567', '+84901234567'],
		['+84 901 234 567', '+84901234567'],
		['0084901234567', '+84901234567'],
		['+14155550123', '+14155550123']
	])('writes %s as %s', (typed, expected) => {
		expect(normalizePhone(typed)).toBe(expected);
	});

	it.each(['', 'alex-smith', 'demo@eiol.dev', '12345', '+84abc', '9012345678'])(
		'leaves %j as typed, for the server to judge',
		(typed) => {
			expect(normalizePhone(typed)).toBe(typed);
		}
	);
});

describe('looksLikePhone', () => {
	it('tells a phone number from an email or a username', () => {
		expect(looksLikePhone('0901234567')).toBe(true);
		expect(looksLikePhone('+84 901 234 567')).toBe(true);
		expect(looksLikePhone('demo@eiol.dev')).toBe(false);
		expect(looksLikePhone('alex-smith')).toBe(false);
	});
});
