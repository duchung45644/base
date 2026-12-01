import { describe, expect, it } from 'vitest';
import { drafts } from './drafts.svelte.ts';

describe('drafts', () => {
	it('keeps the text per conversation', () => {
		drafts.set('a', 'hello');
		drafts.set('b', 'bye');
		expect(drafts.get('a')).toBe('hello');
		expect(drafts.get('b')).toBe('bye');
	});

	it('forgets a draft once the text is empty or blank', () => {
		drafts.set('c', 'hi');
		drafts.set('c', '   ');
		expect(drafts.get('c')).toBe('');
	});
});
