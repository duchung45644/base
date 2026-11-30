import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import {
	fixContrast,
	listContrastFailures,
	readDefaultCases,
	readThemeCases,
	type ThemeCase
} from './theme/themeContrast.ts';

// Guards WCAG AA for the token pairs the parts actually paint, in every theme and both modes,
// so a token edit or a pasted tweakcn theme that drops a pair under its threshold fails here
// instead of in a manual audit. The rules live in theme/themeContrast.ts.
const TOKENS = readFileSync(new URL('./tokens.css', import.meta.url), 'utf8');
const THEMES_DIR = new URL('./themes/', import.meta.url);

const CASES: ThemeCase[] = [
	...readDefaultCases(TOKENS),
	...readdirSync(THEMES_DIR)
		.filter((file) => file.endsWith('.css'))
		.flatMap((file) =>
			readThemeCases(
				TOKENS,
				readFileSync(new URL(file, THEMES_DIR), 'utf8'),
				file.replace('.css', '')
			)
		)
];

describe.each(CASES.map((theme) => [theme.name, theme] as const))('%s tokens', (_name, theme) => {
	it('meet every contrast rule', () => {
		const failures = listContrastFailures(theme).map(
			(f) => `${f.fore} on ${f.back} (${f.rule}): ${f.ratio.toFixed(2)} < ${f.need}`
		);
		expect(failures).toEqual([]);
	});
});

describe('the contrast rules', () => {
	const [light] = readDefaultCases(TOKENS);
	const withTokens = (
		changes: Record<string, [number, number, number]>,
		fieldBorder = light.fieldBorder
	): ThemeCase => ({
		name: 'probe',
		tokens: new Map([...light.tokens, ...Object.entries(changes)]),
		fieldBorder
	});

	it('catch faint muted text, a weak focus ring and a red too light for its tint', () => {
		const failures = listContrastFailures(
			withTokens({
				muted: [0.75, 0, 0],
				focus: [0.9, 0.1, 260],
				danger: [0.65, 0.2, 27]
			})
		);
		expect(failures.map((f) => f.adjust)).toEqual(
			expect.arrayContaining(['muted', 'focus', 'danger'])
		);
	});

	it('ask a field edge for 3:1 only while fields have one (borderless: owner exception)', () => {
		const faint = { 'field-border': [0.95, 0, 0] as [number, number, number] };
		expect(listContrastFailures(withTokens(faint, '1px')).map((f) => f.fore)).toContain(
			'field-border'
		);
		expect(listContrastFailures(withTokens(faint, '0px')).map((f) => f.fore)).not.toContain(
			'field-border'
		);
	});

	it('ask the off state of a toggle control for 3:1, borderless fields or not', () => {
		const faint = { 'control-off': [0.9, 0, 0] as [number, number, number] };
		expect(listContrastFailures(withTokens(faint, '0px')).map((f) => f.fore)).toContain(
			'control-off'
		);
	});

	it('fix by lightness only, keeping hue and chroma', () => {
		const theme = withTokens({ danger: [0.65, 0.2, 27] });
		const fixed = fixContrast(theme).get('danger');
		expect(fixed?.[0]).toBeLessThan(0.65);
		expect(fixed?.slice(1)).toEqual([0.2, 27]);
		expect(listContrastFailures(theme)).toEqual([]);
	});

	it('skip only the pairs a theme is excepted from, and only for that theme', () => {
		const redTokens = new Map([
			...light.tokens,
			['danger', [0.65, 0.2, 27] as [number, number, number]]
		]);
		const failsFor = (name: string) =>
			listContrastFailures({ name, tokens: redTokens, fieldBorder: light.fieldBorder }).filter(
				(f) => f.rule === 'tint' && f.fore === 'danger'
			).length;
		expect(failsFor('probe light')).toBeGreaterThan(0);
		expect(failsFor('eiol light')).toBe(0);
	});
});
