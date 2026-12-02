import { describe, expect, it } from 'vitest';
import { DEFAULT_UI_THEME, formatThemeName, parseUiTheme, UI_THEMES } from './uiThemes.ts';

describe('uiThemes', () => {
	it('lists the default first and HeroUI second', () => {
		expect(UI_THEMES.slice(0, 2)).toEqual(['eiol', 'heroui']);
		expect(UI_THEMES).toContain('vercel');
	});

	it.each([
		['modern-minimal', 'Modern Minimal'],
		['heroui', 'HeroUI'],
		['eiol', 'EIOL'],
		['vercel', 'Vercel']
	])('formats %s as %s', (name, label) => {
		expect(formatThemeName(name)).toBe(label);
	});

	it('falls back to the default for an unknown or non-string value', () => {
		expect(parseUiTheme('vercel')).toBe('vercel');
		expect(parseUiTheme('nope')).toBe(DEFAULT_UI_THEME);
		expect(parseUiTheme(42)).toBe(DEFAULT_UI_THEME);
		expect(parseUiTheme(undefined)).toBe(DEFAULT_UI_THEME);
	});
});
