import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

// Guards WCAG AA for the token pairs the parts actually paint, in both themes, so a token edit
// that drops a pair under its threshold fails here instead of in a manual audit.
const CSS = readFileSync(new URL('./tokens.css', import.meta.url), 'utf8');

type Rgb = [number, number, number];

function readTokens(selector: string): Map<string, Rgb> {
	const start = CSS.indexOf(`${selector} {`);
	const body = CSS.slice(start, CSS.indexOf('}', start));
	const tokens = new Map<string, Rgb>();
	for (const match of body.matchAll(/--([a-z-]+):\s*oklch\(([\d.]+) ([\d.]+) ([\d.]+)\)/g)) {
		tokens.set(match[1], oklchToLinearRgb(Number(match[2]), Number(match[3]), Number(match[4])));
	}
	return tokens;
}

function oklchToLinearRgb(lightness: number, chroma: number, hue: number): Rgb {
	const a = chroma * Math.cos((hue * Math.PI) / 180);
	const b = chroma * Math.sin((hue * Math.PI) / 180);
	const l = (lightness + 0.3963377774 * a + 0.2158037573 * b) ** 3;
	const m = (lightness - 0.1055613458 * a - 0.0638541728 * b) ** 3;
	const s = (lightness - 0.0894841775 * a - 1.291485548 * b) ** 3;
	const rgb: Rgb = [
		4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
		-1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
		-0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s
	];
	return rgb.map((channel) => Math.min(1, Math.max(0, channel))) as Rgb;
}

const encode = (x: number): number => (x <= 0.0031308 ? 12.92 * x : 1.055 * x ** (1 / 2.4) - 0.055);
const decode = (x: number): number => (x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4);

/** `bg-x/NN` over a base: browsers blend in gamma-encoded sRGB. */
function buildTint(color: Rgb, base: Rgb, alpha: number): Rgb {
	return color.map((c, i) => decode(encode(c) * alpha + encode(base[i]) * (1 - alpha))) as Rgb;
}

function buildRatio(fore: Rgb, back: Rgb): number {
	const luminance = (c: Rgb): number => 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
	const [high, low] = [luminance(fore), luminance(back)].sort((x, y) => y - x);
	return (high + 0.05) / (low + 0.05);
}

const TEXT = 4.5;
const EDGE = 3;
const TONES = ['destructive', 'success', 'warning', 'info'];

describe.each([
	['light', ':root', 0.2],
	['dark', '.dark', 0.2]
])('%s theme tokens', (_theme, selector, strongestTint) => {
	const tokens = readTokens(selector);
	const get = (name: string): Rgb => {
		const value = tokens.get(name);
		if (!value) throw new Error(`Token --${name} missing in ${selector}`);
		return value;
	};

	it.each(['background', 'card', 'popover'])('text tokens are readable on %s', (surface) => {
		expect(buildRatio(get('foreground'), get(surface))).toBeGreaterThanOrEqual(TEXT);
		expect(buildRatio(get('muted-foreground'), get(surface))).toBeGreaterThanOrEqual(TEXT);
	});

	it('muted text is readable on muted', () => {
		expect(buildRatio(get('muted-foreground'), get('muted'))).toBeGreaterThanOrEqual(TEXT);
	});

	it('input edge and focus ring stand out from the surfaces', () => {
		for (const surface of ['background', 'card']) {
			expect(buildRatio(get('input'), get(surface))).toBeGreaterThanOrEqual(EDGE);
			expect(buildRatio(get('ring'), get(surface))).toBeGreaterThanOrEqual(EDGE);
		}
	});

	// Tone text sits on its own tint (destructive button, badges, group pills); the strongest
	// tint any part uses — the hover state — is the worst case.
	it.each(TONES)('%s text is readable on its strongest tint', (tone) => {
		for (const surface of ['background', 'card']) {
			const back = buildTint(get(tone), get(surface), strongestTint);
			expect(buildRatio(get(tone), back)).toBeGreaterThanOrEqual(TEXT);
		}
	});
});
