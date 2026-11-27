// WCAG 2 contrast between two colours, for the colours page. The browser resolves the token
// (any CSS colour, alpha included) by painting it over the background on a 1×1 canvas.

export type Rgb = readonly [number, number, number];

/** WCAG relative luminance of an sRGB colour with 0–255 channels. */
export function getRelativeLuminance([r, g, b]: Rgb): number {
	const linear = (channel: number): number => {
		const c = channel / 255;
		return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
	};
	return 0.2126 * linear(r) + 0.7152 * linear(g) + 0.0722 * linear(b);
}

/** Ratio from 1 (same) to 21 (black on white). */
export function getContrastRatio(a: Rgb, b: Rgb): number {
	const [light, dark] = [getRelativeLuminance(a), getRelativeLuminance(b)].sort((x, y) => y - x);
	return (light + 0.05) / (dark + 0.05);
}

/** WCAG level for normal text: AAA ≥ 7, AA ≥ 4.5, "AA large" ≥ 3. */
export function formatContrastLevel(ratio: number): string {
	if (ratio >= 7) return 'AAA';
	if (ratio >= 4.5) return 'AA';
	if (ratio >= 3) return 'AA large';
	return 'fail';
}

/** The token painted over the background token, as the screen shows it. */
export function readTokenOverBackground(token: string, background: string): Rgb {
	const canvas = document.createElement('canvas');
	canvas.width = canvas.height = 1;
	const context = canvas.getContext('2d', { willReadFrequently: true });
	if (!context) return [0, 0, 0];
	const styles = getComputedStyle(document.documentElement);
	for (const name of [background, token]) {
		context.fillStyle = styles.getPropertyValue(`--${name}`).trim();
		context.fillRect(0, 0, 1, 1);
	}
	const [r, g, b] = context.getImageData(0, 0, 1, 1).data;
	return [r, g, b];
}
