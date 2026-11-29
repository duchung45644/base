import { describe, expect, it } from 'vitest';
import { addTag, removeTag } from './tagList.ts';

describe('addTag', () => {
	it('trims the tag and collapses its inner spaces', () => {
		expect(addTag(['api'], '  back   end  ')).toEqual(['api', 'back end']);
	});

	it('refuses an empty tag', () => {
		expect(addTag(['api'], '   ')).toEqual(['api']);
	});

	it('refuses a tag that differs only by case or accents', () => {
		expect(addTag(['da nang'], 'Đà Nẵng')).toEqual(['da nang']);
	});

	it('respects the maximum', () => {
		expect(addTag(['api', 'ui'], 'docs', 2)).toEqual(['api', 'ui']);
		expect(addTag(['api'], 'docs', 2)).toEqual(['api', 'docs']);
	});
});

describe('removeTag', () => {
	it('removes the tag at the given index', () => {
		expect(removeTag(['api', 'ui', 'docs'], 1)).toEqual(['api', 'docs']);
	});
});
