import { describe, expect, it } from 'vitest';
import { decideInlineEdit } from './inlineEdit.ts';

describe('decideInlineEdit', () => {
	it('cancels when the text is unchanged', () => {
		expect(decideInlineEdit('Review API', '  Review API  ', true)).toEqual({ kind: 'cancel' });
	});

	it('treats a whitespace-only change as empty', () => {
		expect(decideInlineEdit('Review API', '   ', false)).toEqual({
			kind: 'save',
			value: ''
		});
	});

	it('refuses an empty required value', () => {
		expect(decideInlineEdit('Review API', '  ', true)).toEqual({ kind: 'invalid' });
	});

	it('saves an empty optional value', () => {
		expect(decideInlineEdit('', '', false)).toEqual({ kind: 'cancel' });
		expect(decideInlineEdit('Review API', '', false)).toEqual({ kind: 'save', value: '' });
	});

	it('saves the trimmed text of a real change', () => {
		expect(decideInlineEdit('Review API', '  Review API v2  ', true)).toEqual({
			kind: 'save',
			value: 'Review API v2'
		});
	});
});
