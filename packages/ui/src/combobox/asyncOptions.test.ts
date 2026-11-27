import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { AsyncOptions } from './asyncOptions.svelte.ts';
import { filterOptions } from './filterOptions.ts';
import type { ComboboxOption } from './combobox.types.ts';

const option = (label: string): ComboboxOption => ({ value: label, label });

describe('AsyncOptions', () => {
	beforeEach(() => vi.useFakeTimers());
	afterEach(() => vi.useRealTimers());

	it('searches once typing pauses', async () => {
		const search = vi.fn(async (query: string) => [option(query)]);
		const list = new AsyncOptions(search, 200);
		list.setQuery('a');
		list.setQuery('an');
		expect(list.isLoading).toBe(true);
		await vi.advanceTimersByTimeAsync(200);
		expect(search).toHaveBeenCalledTimes(1);
		expect(search.mock.calls[0][0]).toBe('an');
		expect(list.options).toEqual([option('an')]);
		expect(list.isLoading).toBe(false);
	});

	it('drops the late answer of a query a newer one replaced', async () => {
		const answers: Record<string, (value: ComboboxOption[]) => void> = {};
		const signals: AbortSignal[] = [];
		const list = new AsyncOptions((query, signal) => {
			signals.push(signal);
			return new Promise((resolve) => (answers[query] = resolve));
		}, 0);
		list.setQuery('old', true);
		list.setQuery('new', true);
		expect(signals[0].aborted).toBe(true);
		answers.new([option('new')]);
		answers.old([option('old')]);
		await vi.runAllTimersAsync();
		expect(list.options).toEqual([option('new')]);
	});

	it('says when the search failed', async () => {
		const list = new AsyncOptions(async () => Promise.reject(new Error('offline')), 0);
		list.setQuery('x', true);
		await vi.runAllTimersAsync();
		expect(list.hasFailed).toBe(true);
		expect(list.isLoading).toBe(false);
		expect(list.options).toEqual([]);
	});
});

describe('filterOptions', () => {
	const people = [
		{ value: '1', label: 'Nguyễn Văn Bình', description: 'binh@eiol.ai' },
		{ value: '2', label: 'Trần Thị Đào' }
	];

	it('matches label or description without case or accents', () => {
		expect(filterOptions(people, 'BINH').map((item) => item.value)).toEqual(['1']);
		expect(filterOptions(people, 'dao').map((item) => item.value)).toEqual(['2']);
		expect(filterOptions(people, '@eiol').map((item) => item.value)).toEqual(['1']);
		expect(filterOptions(people, '  ')).toHaveLength(2);
	});
});
