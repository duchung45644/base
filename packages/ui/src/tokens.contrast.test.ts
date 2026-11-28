import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { listContrastFailures, readDefaultCases, type ThemeCase } from './theme/themeContrast.ts';

// Guards WCAG AA for the token pairs the parts actually paint, in both modes,
// so a token edit that drops a pair under its threshold fails here
// instead of in a manual audit. The rules live in theme/themeContrast.ts.
const TOKENS = readFileSync(new URL('./tokens.css', import.meta.url), 'utf8');
const CASES: ThemeCase[] = readDefaultCases(TOKENS);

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
		fieldBorder = '1px'
	): ThemeCase => ({
		name: 'probe',
		tokens: new Map([...light.tokens, ...Object.entries(changes)]),
		fieldBorder
	});

	it('catch faint muted text, a weak focus ring and a red too light for its tint', () => {
		const failures = listContrastFailures(
			withTokens({
				'muted-foreground': [0.75, 0, 0],
				ring: [0.9, 0.1, 260],
				destructive: [0.65, 0.2, 27]
			})
		);
		expect(failures.map((f) => f.adjust)).toEqual(
			expect.arrayContaining(['muted-foreground', 'ring', 'destructive'])
		);
	});

	it('require a visible fill when a theme drops the field edge', () => {
		const theme = withTokens({ field: [1, 0, 0], background: [0.98, 0, 0] }, '0px');
		expect(listContrastFailures(theme).map((f) => f.rule)).toContain('field fill');
	});
});
