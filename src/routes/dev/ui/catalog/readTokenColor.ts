import type { Rgb } from '@eiol/ui/theme';

// The browser resolves the token (any CSS colour, alpha included) by painting it over the
// background on a 1×1 canvas, so the colours page measures what the screen shows.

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
