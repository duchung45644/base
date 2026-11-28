// WCAG 2 contrast between two colours: the catalog's colours page shows it and
// tokens.contrast.test.ts enforces it for every theme.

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
