import { describe, expect, it } from 'vitest';
import { findBoundViolation, formatDateText, parseDateText } from './dateText.ts';

const VI = 'dd/mm/yyyy';
const EN = 'mm/dd/yyyy';

describe('formatDateText', () => {
	it('writes the date in the pattern order', () => {
		expect(formatDateText('2026-11-27', VI)).toBe('27/11/2026');
		expect(formatDateText('2026-11-27', EN)).toBe('11/27/2026');
		expect(formatDateText('2026-11-27', 'yyyy-mm-dd')).toBe('2026-11-27');
	});

	it('is empty for no date or a value that is not ISO', () => {
		expect(formatDateText(null, VI)).toBe('');
		expect(formatDateText('27/11/2026', VI)).toBe('');
	});
});

describe('parseDateText', () => {
	it('reads day first in Vietnamese and month first in English', () => {
		expect(parseDateText('03/04/2026', VI)).toEqual({ ok: true, value: '2026-04-03' });
		expect(parseDateText('03/04/2026', EN)).toEqual({ ok: true, value: '2026-03-04' });
	});

	it('accepts other separators, single digits, two-digit years and bare digits', () => {
		expect(parseDateText('1.2.2026', VI)).toEqual({ ok: true, value: '2026-02-01' });
		expect(parseDateText('27-11-26', VI)).toEqual({ ok: true, value: '2026-11-27' });
		expect(parseDateText(' 27 11 2026 ', VI)).toEqual({ ok: true, value: '2026-11-27' });
		expect(parseDateText('27112026', VI)).toEqual({ ok: true, value: '2026-11-27' });
		expect(parseDateText('11272026', EN)).toEqual({ ok: true, value: '2026-11-27' });
	});

	it('reads an ISO date whatever the pattern', () => {
		expect(parseDateText('2026-11-27', VI)).toEqual({ ok: true, value: '2026-11-27' });
		expect(parseDateText('2026-11-27', EN)).toEqual({ ok: true, value: '2026-11-27' });
	});

	it('treats empty text as no date', () => {
		expect(parseDateText('   ', VI)).toEqual({ ok: true, value: null });
	});

	it('refuses dates that do not exist and text that is not a date', () => {
		for (const text of [
			'31/02/2026',
			'29/02/2025',
			'13/13/2026',
			'00/01/2026',
			'tomorrow',
			'1/2'
		]) {
			expect(parseDateText(text, VI)).toEqual({ ok: false });
		}
		expect(parseDateText('29/02/2028', VI)).toEqual({ ok: true, value: '2028-02-29' });
		expect(parseDateText('12/31/2026', VI)).toEqual({ ok: false });
	});
});

describe('findBoundViolation', () => {
	it('compares with inclusive bounds', () => {
		expect(findBoundViolation('2026-01-01', '2026-01-01', '2026-12-31')).toBeNull();
		expect(findBoundViolation('2025-12-31', '2026-01-01', undefined)).toBe('min');
		expect(findBoundViolation('2027-01-01', undefined, '2026-12-31')).toBe('max');
	});
});
