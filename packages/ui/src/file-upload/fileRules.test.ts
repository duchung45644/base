import { describe, expect, it } from 'vitest';
import { buildFileSelection, isAcceptedType } from './fileRules.ts';

const file = (name: string, type: string, size = 10, lastModified = 1) =>
	new File([new Uint8Array(size)], name, { type, lastModified });

describe('isAcceptedType', () => {
	it('matches extensions, exact types and wildcards, ignoring case', () => {
		expect(isAcceptedType(file('Plan.PDF', 'application/pdf'), '.pdf')).toBe(true);
		expect(isAcceptedType(file('a.png', 'image/png'), 'image/*')).toBe(true);
		expect(isAcceptedType(file('a.zip', 'application/zip'), 'application/zip, .pdf')).toBe(true);
		expect(isAcceptedType(file('a.exe', 'application/x-msdownload'), '.pdf,image/*')).toBe(false);
	});

	it('accepts everything without a list', () => {
		expect(isAcceptedType(file('a.exe', ''), undefined)).toBe(true);
		expect(isAcceptedType(file('a.exe', ''), ' ')).toBe(true);
	});
});

describe('buildFileSelection', () => {
	it('keeps good files and says why the others were refused', () => {
		const big = file('big.png', 'image/png', 2000);
		const exe = file('run.exe', 'application/x-msdownload');
		const ok = file('ok.png', 'image/png');
		const result = buildFileSelection([], [big, exe, ok], { accept: 'image/*', maxSize: 1000 });
		expect(result.files).toEqual([ok]);
		expect(result.rejected).toEqual([
			{ file: big, reason: 'size' },
			{ file: exe, reason: 'type' }
		]);
	});

	it('counts files already held against maxFiles', () => {
		const held = [file('a.txt', 'text/plain')];
		const result = buildFileSelection(
			held,
			[file('b.txt', 'text/plain'), file('c.txt', 'text/plain')],
			{ maxFiles: 2 }
		);
		expect(result.files.map((item) => item.name)).toEqual(['a.txt', 'b.txt']);
		expect(result.rejected.map((item) => item.reason)).toEqual(['count']);
	});

	it('skips a file already held without calling it an error', () => {
		const held = file('a.txt', 'text/plain');
		const again = file('a.txt', 'text/plain');
		expect(buildFileSelection([held], [again], {})).toEqual({ files: [held], rejected: [] });
	});
});
