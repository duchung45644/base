import { describe, expect, it } from 'vitest';
import { findMentionQuery, insertMention } from './mentionQuery.ts';

describe('findMentionQuery', () => {
	it('finds a mention at the start of the text', () => {
		expect(findMentionQuery('@ali', 4)).toEqual({ start: 0, query: 'ali' });
	});

	it('finds a mention after a space', () => {
		expect(findMentionQuery('hi @ali', 7)).toEqual({ start: 3, query: 'ali' });
	});

	it('finds a mention after a newline', () => {
		expect(findMentionQuery('hi\n@ali', 7)).toEqual({ start: 3, query: 'ali' });
	});

	it('ignores @ inside an email address', () => {
		expect(findMentionQuery('a@b.com', 7)).toBeNull();
	});

	it('matches a query with Vietnamese letters', () => {
		expect(findMentionQuery('@Nguyễn', 7)).toEqual({ start: 0, query: 'Nguyễn' });
	});

	it('returns null when the query contains a space', () => {
		expect(findMentionQuery('@ali ce', 7)).toBeNull();
	});

	it('returns the empty query right after @', () => {
		expect(findMentionQuery('hi @', 4)).toEqual({ start: 3, query: '' });
	});
});

describe('insertMention', () => {
	it('replaces the query and keeps the text after the caret', () => {
		expect(insertMention('hi @al there', 3, 6, 'Alice')).toEqual({
			text: 'hi @Alice  there',
			caret: 10
		});
	});

	it('inserts at the start', () => {
		expect(insertMention('@a', 0, 2, 'Alice')).toEqual({ text: '@Alice ', caret: 7 });
	});

	it('adds a trailing space for continued typing', () => {
		const result = insertMention('see @bo', 4, 7, 'Bob');
		expect(result.text).toBe('see @Bob ');
		expect(result.caret).toBe(result.text.length);
	});
});
