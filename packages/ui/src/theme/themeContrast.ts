import { getContrastRatio, type Rgb } from './contrast.ts';

// The WCAG AA rules every theme must meet, in one place: tokens.contrast.test.ts enforces them
// and scripts/theme-add.mjs reports (and with --fix repairs) a theme pulled from tweakcn.
// Plain TypeScript with no runtime imports beyond contrast.ts, so Node runs it as is.

/** Linear-light sRGB, 0–1 per channel. */
export type Linear = [number, number, number];
export type Oklch = [lightness: number, chroma: number, hue: number];

export interface ThemeCase {
	name: string;
	tokens: Map<string, Oklch>;
	/** `--field-border-width`: a field without an edge needs a visible fill instead. */
	fieldBorder: string;
}

export interface ContrastFailure {
	rule: string;
	fore: string;
	back: string;
	ratio: number;
	need: number;
	/** The token whose lightness a fix moves, and which way (away from the other colour). */
	adjust: string;
}

const TEXT = 4.5;
const EDGE = 3;
const TONES = ['destructive', 'success', 'warning', 'info'];
/** The strongest tint any part paints under tone text (destructive button hover, badges). */
export const STRONGEST_TINT = 0.2;

export function readBlock(css: string, selector: string): Map<string, Oklch> {
	const start = css.indexOf(`${selector} {`);
	if (start < 0) throw new Error(`Selector ${selector} not found`);
	const body = css.slice(start, css.indexOf('}', start));
	const tokens = new Map<string, Oklch>();
	const pattern = /--([a-z0-9-]+):\s*oklch\(([\d.]+) ([\d.]+) ([\d.]+)\)/g;
	for (const match of body.matchAll(pattern)) {
		tokens.set(match[1], [Number(match[2]), Number(match[3]), Number(match[4])]);
	}
	return tokens;
}

function readFieldBorder(css: string, selector: string): string | undefined {
	const start = css.indexOf(`${selector} {`);
	if (start < 0) return undefined;
	const body = css.slice(start, css.indexOf('}', start));
	return /--field-border-width:\s*([^;]+);/.exec(body)?.[1].trim();
}

/** The default theme's two modes, from tokens.css. */
export function readDefaultCases(tokensCss: string): [ThemeCase, ThemeCase] {
	const light = readBlock(tokensCss, ':root');
	const border = readFieldBorder(tokensCss, ':root') ?? '1px';
	return [
		{ name: 'default light', tokens: light, fieldBorder: border },
		{
			name: 'default dark',
			tokens: new Map([...light, ...readBlock(tokensCss, '.dark')]),
			fieldBorder: readFieldBorder(tokensCss, '.dark') ?? border
		}
	];
}

/** A theme file's two modes, each over the default it overrides. */
export function readThemeCases(tokensCss: string, themeCss: string, name: string): ThemeCase[] {
	const [light, dark] = readDefaultCases(tokensCss);
	const lightSelector = `:root[data-theme='${name}']`;
	const lightBorder = readFieldBorder(themeCss, lightSelector) ?? light.fieldBorder;
	return [
		{
			name: `${name} light`,
			tokens: new Map([...light.tokens, ...readBlock(themeCss, lightSelector)]),
			fieldBorder: lightBorder
		},
		{
			name: `${name} dark`,
			tokens: new Map([...dark.tokens, ...readBlock(themeCss, `${lightSelector}.dark`)]),
			fieldBorder: readFieldBorder(themeCss, `${lightSelector}.dark`) ?? lightBorder
		}
	];
}

export function oklchToLinear([lightness, chroma, hue]: Oklch): Linear {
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

interface Pair {
	rule: string;
	fore: string;
	back: string;
	need: number;
	adjust: string;
	tint?: boolean;
}

function listPairs(fieldBorder: string): Pair[] {
	const pairs: Pair[] = [];
	const text = (fore: string, back: string, adjust = fore): Pair => ({
		rule: 'text',
		fore,
		back,
		need: TEXT,
		adjust
	});
	for (const surface of ['background', 'card', 'popover', 'muted']) {
		if (surface !== 'muted') pairs.push(text('foreground', surface));
		pairs.push(text('muted-foreground', surface));
	}
	pairs.push(text('primary-foreground', 'primary', 'primary'));
	pairs.push(text('secondary-foreground', 'secondary'));
	for (const surface of ['background', 'card']) {
		for (const edge of ['input', 'ring']) {
			pairs.push({ rule: 'edge', fore: edge, back: surface, need: EDGE, adjust: edge });
		}
		for (const tone of TONES) {
			pairs.push({ rule: 'tint', fore: tone, back: surface, need: TEXT, adjust: tone, tint: true });
		}
	}
	if (parseFloat(fieldBorder) === 0) {
		pairs.push({
			rule: 'field fill',
			fore: 'field',
			back: 'background',
			need: EDGE,
			adjust: 'field'
		});
	}
	return pairs;
}

function measure(tokens: Map<string, Oklch>, pair: Pair): number {
	const get = (name: string): Linear => {
		const value = tokens.get(name);
		if (!value) throw new Error(`Token --${name} missing (or not oklch)`);
		return oklchToLinear(value);
	};
	const fore = get(pair.fore);
	const back = pair.tint ? buildTint(fore, get(pair.back), STRONGEST_TINT) : toRgb(get(pair.back));
	return getContrastRatio(toRgb(fore), back);
}

export function listContrastFailures(theme: ThemeCase): ContrastFailure[] {
	return listPairs(theme.fieldBorder)
		.map((pair) => ({ ...pair, ratio: measure(theme.tokens, pair) }))
		.filter((result) => result.ratio < result.need)
		.map(({ rule, fore, back, ratio, need, adjust }) => ({
			rule,
			fore,
			back,
			ratio,
			need,
			adjust
		}));
}

/**
 * Moves the lightness of failing tokens (hue and chroma kept) in small steps until every rule
 * passes; returns the tokens it changed. A token is moved away from the colour it is read
 * against: darker on a light page, lighter on a dark one.
 */
export function fixContrast(theme: ThemeCase): Map<string, Oklch> {
	const changed = new Map<string, Oklch>();
	for (let round = 0; round < 400; round++) {
		const failure = listContrastFailures(theme)[0];
		if (!failure) return changed;
		const token = theme.tokens.get(failure.adjust);
		const other = theme.tokens.get(failure.adjust === failure.fore ? failure.back : failure.fore);
		if (!token || !other) throw new Error(`Cannot fix --${failure.adjust}`);
		const step = token[0] >= other[0] ? 0.005 : -0.005;
		const next: Oklch = [
			Math.min(1, Math.max(0, +(token[0] + step).toFixed(4))),
			token[1],
			token[2]
		];
		if (next[0] === token[0]) throw new Error(`--${failure.adjust} cannot reach ${failure.need}:1`);
		theme.tokens.set(failure.adjust, next);
		changed.set(failure.adjust, next);
	}
	throw new Error('Contrast fix did not converge');
}
