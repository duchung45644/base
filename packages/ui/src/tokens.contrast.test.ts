import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { getContrastRatio, type Rgb } from './theme/contrast.ts';

// Guards WCAG AA for the token pairs the parts actually paint, in every theme and both modes,
// so a token edit or a pasted tweakcn theme that drops a pair under its threshold fails here
// instead of in a manual audit.
const TOKENS = readFileSync(new URL('./tokens.css', import.meta.url), 'utf8');
const THEMES_DIR = new URL('./themes/', import.meta.url);
const THEME_FILES = readdirSync(THEMES_DIR).filter((file) => file.endsWith('.css'));

/** Linear-light sRGB, 0–1 per channel. */
type Linear = [number, number, number];

function readBlock(css: string, selector: string): Map<string, Linear> {
	const start = css.indexOf(`${selector} {`);
	if (start < 0) throw new Error(`Selector ${selector} not found`);
	const body = css.slice(start, css.indexOf('}', start));
	const tokens = new Map<string, Linear>();
	const pattern = /--([a-z0-9-]+):\s*oklch\(([\d.]+) ([\d.]+) ([\d.]+)\)/g;
	for (const match of body.matchAll(pattern)) {
		tokens.set(match[1], oklchToLinear(Number(match[2]), Number(match[3]), Number(match[4])));
	}
	return tokens;
}

/** The field's edge width in this block, when it sets one. */
function readFieldBorder(css: string, selector: string): string | undefined {
	const start = css.indexOf(`${selector} {`);
	const body = css.slice(start, css.indexOf('}', start));
	return /--field-border-width:\s*([^;]+);/.exec(body)?.[1].trim();
}

function oklchToLinear(lightness: number, chroma: number, hue: number): Linear {
	const a = chroma * Math.cos((hue * Math.PI) / 180);
	const b = chroma * Math.sin((hue * Math.PI) / 180);
	const l = (lightness + 0.3963377774 * a + 0.2158037573 * b) ** 3;
	const m = (lightness - 0.1055613458 * a - 0.0638541728 * b) ** 3;
	const s = (lightness - 0.0894841775 * a - 1.291485548 * b) ** 3;
	const rgb: Linear = [
		4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
		-1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
		-0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s
	];
	return rgb.map((channel) => Math.min(1, Math.max(0, channel))) as Linear;
}

const encode = (x: number): number => (x <= 0.0031308 ? 12.92 * x : 1.055 * x ** (1 / 2.4) - 0.055);
const toRgb = (color: Linear): Rgb => color.map((c) => encode(c) * 255) as unknown as Rgb;

/** `bg-x/NN` over a base, blended as browsers do: in gamma-encoded sRGB. */
function buildTint(color: Linear, base: Linear, alpha: number): Rgb {
	return color.map(
		(c, i) => (encode(c) * alpha + encode(base[i]) * (1 - alpha)) * 255
	) as unknown as Rgb;
}

const TEXT = 4.5;
const EDGE = 3;
const TONES = ['destructive', 'success', 'warning', 'info'];
// The strongest tint any part paints under tone text (destructive button hover, badges).
const STRONGEST_TINT = 0.2;

type Case = [name: string, tokens: Map<string, Linear>, fieldBorder: string];

const DEFAULT_BORDER = readFieldBorder(TOKENS, ':root') ?? '1px';
const CASES: Case[] = [
	['default light', readBlock(TOKENS, ':root'), DEFAULT_BORDER],
	[
		'default dark',
		new Map([...readBlock(TOKENS, ':root'), ...readBlock(TOKENS, '.dark')]),
		readFieldBorder(TOKENS, '.dark') ?? DEFAULT_BORDER
	]
];
for (const file of THEME_FILES) {
	const css = readFileSync(new URL(file, THEMES_DIR), 'utf8');
	const name = file.replace('.css', '');
	const lightSelector = `:root[data-theme='${name}']`;
	const darkSelector = `${lightSelector}.dark`;
	const lightBorder = readFieldBorder(css, lightSelector) ?? DEFAULT_BORDER;
	CASES.push(
		[`${name} light`, new Map([...CASES[0][1], ...readBlock(css, lightSelector)]), lightBorder],
		[
			`${name} dark`,
			new Map([...CASES[1][1], ...readBlock(css, darkSelector)]),
			readFieldBorder(css, darkSelector) ?? lightBorder
		]
	);
}

describe.each(CASES)('%s tokens', (_name, tokens, fieldBorder) => {
	const get = (name: string): Linear => {
		const value = tokens.get(name);
		if (!value) throw new Error(`Token --${name} missing`);
		return value;
	};
	const ratio = (fore: string, back: string): number =>
		getContrastRatio(toRgb(get(fore)), toRgb(get(back)));

	it.each(['background', 'card', 'popover'])('text tokens are readable on %s', (surface) => {
		expect(ratio('foreground', surface)).toBeGreaterThanOrEqual(TEXT);
		expect(ratio('muted-foreground', surface)).toBeGreaterThanOrEqual(TEXT);
	});

	it('muted text is readable on muted', () => {
		expect(ratio('muted-foreground', 'muted')).toBeGreaterThanOrEqual(TEXT);
	});

	it('primary and secondary buttons are readable', () => {
		expect(ratio('primary-foreground', 'primary')).toBeGreaterThanOrEqual(TEXT);
		expect(ratio('secondary-foreground', 'secondary')).toBeGreaterThanOrEqual(TEXT);
	});

	// A theme may drop the field's edge (HeroUI does) only when the field's own fill still
	// shows where it is: 3:1 against the page (WCAG 1.4.11).
	it('a field without an edge is still visible', () => {
		if (parseFloat(fieldBorder) > 0) return;
		expect(ratio('field', 'background')).toBeGreaterThanOrEqual(EDGE);
	});

	it('input edge and focus ring stand out from the surfaces', () => {
		for (const surface of ['background', 'card']) {
			expect(ratio('input', surface)).toBeGreaterThanOrEqual(EDGE);
			expect(ratio('ring', surface)).toBeGreaterThanOrEqual(EDGE);
		}
	});

	it.each(TONES)('%s text is readable on its strongest tint', (tone) => {
		for (const surface of ['background', 'card']) {
			const back = buildTint(get(tone), get(surface), STRONGEST_TINT);
			expect(getContrastRatio(toRgb(get(tone)), back)).toBeGreaterThanOrEqual(TEXT);
		}
	});
});
