import { describe, expect, it } from 'vitest';
import { buildInitials } from './buildInitials.ts';

describe('buildInitials', () => {
	it.each([
		[
			'Vietnamese, two-word given name',
			{ displayName: 'Nguyễn Văn An', givenName: 'Văn An', familyName: 'Nguyễn' },
			'VA'
		],
		[
			'Vietnamese, one-word given name',
			{ displayName: 'Lê Hoa', givenName: 'Hoa', familyName: 'Lê' },
			'HL'
		],
		['Western name', { displayName: 'John Smith', givenName: 'John', familyName: 'Smith' }, 'JS'],
		[
			'Western middle name',
			{ displayName: 'Mary Jane Watson', givenName: 'Mary Jane', familyName: 'Watson' },
			'MJ'
		],
		[
			'Vietnamese without diacritics',
			{ displayName: 'Tran Thi Mai', givenName: 'Thi Mai', familyName: 'Tran' },
			'TM'
		],
		[
			'letter with diacritic kept',
			{ displayName: 'Đỗ Đức', givenName: 'Đức', familyName: 'Đỗ' },
			'ĐĐ'
		],
		['no parts: last two words of the display name', { displayName: 'Nguyễn Văn An' }, 'VA'],
		['no parts, one word', { displayName: 'admin' }, 'A'],
		['given name only', { displayName: 'Cher', givenName: 'Cher' }, 'C'],
		[
			'extra spaces',
			{ displayName: '  Phạm   Minh  ', givenName: '  Minh ', familyName: ' Phạm ' },
			'MP'
		],
		['decomposed Unicode input', { displayName: 'Àn', givenName: 'Àn' }, 'À'],
		['empty name', { displayName: '' }, '']
	])('%s', (_case, person, expected) => {
		expect(buildInitials(person)).toBe(expected);
	});
});
