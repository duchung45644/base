import { describe, expect, it } from 'vitest';
import { parseNextPath } from './nextPath.ts';

describe('parseNextPath', () => {
	it('keeps a same-origin path with its query and hash', () => {
		expect(parseNextPath('/acme/tasks?view=board#t-1')).toBe('/acme/tasks?view=board#t-1');
	});

	it.each([
		['missing', null],
		['empty', ''],
		['absolute URL', 'https://evil.com'],
		['scheme-relative', '//evil.com'],
		['backslash', '/\\evil.com'],
		['tab the parser drops', '/\t/evil.com'],
		['newline', '/\n/evil.com'],
		['javascript scheme', 'javascript:alert(1)'],
		['relative path', 'acme/tasks']
	])('falls back for %s', (_case, value) => {
		expect(parseNextPath(value, '/home')).toBe('/home');
	});
});
