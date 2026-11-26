import { describe, expect, it } from 'vitest';
import { isServedByNewApp } from './crossApp.ts';

const PREFIXES = ['/tasks', '/calendar'];

describe('isServedByNewApp', () => {
	it('matches a prefix and everything under it', () => {
		expect(isServedByNewApp('/tasks', PREFIXES)).toBe(true);
		expect(isServedByNewApp('/tasks/123', PREFIXES)).toBe(true);
	});

	it('does not match a longer name or an unlisted path', () => {
		expect(isServedByNewApp('/tasksfoo', PREFIXES)).toBe(false);
		expect(isServedByNewApp('/email', PREFIXES)).toBe(false);
		expect(isServedByNewApp('/', PREFIXES)).toBe(false);
	});
});
