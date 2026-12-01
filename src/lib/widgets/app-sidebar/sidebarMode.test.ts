import { describe, expect, it } from 'vitest';
import { parseSidebarMode } from './sidebarMode.svelte.ts';

describe('parseSidebarMode', () => {
	it('starts mini when nothing is saved', () => {
		expect(parseSidebarMode(undefined)).toBe('mini');
	});

	it('keeps a saved choice', () => {
		expect(parseSidebarMode('expanded')).toBe('expanded');
		expect(parseSidebarMode('mini')).toBe('mini');
	});

	it('ignores a value it does not know', () => {
		expect(parseSidebarMode('wide')).toBe('mini');
		expect(parseSidebarMode(42)).toBe('mini');
	});
});
