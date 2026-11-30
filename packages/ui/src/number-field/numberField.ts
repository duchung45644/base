// The arithmetic behind NumberField, kept pure so it is tested without a browser. Mirrors React
// Aria's NumberField (the base of HeroUI's): step from min, clamp to [min, max], and a typed
// value that is not a number is rejected on blur rather than guessed.

export interface NumberBounds {
	min?: number;
	max?: number;
	step?: number;
}

/** "1,5" and "1.5" both read as 1.5; spaces are ignored; anything else is null. */
export function parseNumber(text: string): number | null {
	const cleaned = text.trim().replace(/\s/g, '').replace(',', '.');
	if (cleaned === '' || !/^-?\d*\.?\d+$|^-?\d+\.?$/.test(cleaned)) return null;
	const value = Number(cleaned);
	return Number.isFinite(value) ? value : null;
}

export function clampNumber(value: number, { min, max }: NumberBounds): number {
	return Math.min(max ?? Infinity, Math.max(min ?? -Infinity, value));
}

/** Decimal places of a number, so 0.1 + 0.2 shows 0.3, not 0.30000000000000004. */
function countDecimals(value: number): number {
	const text = String(value);
	return text.includes('.') ? text.split('.')[1].length : 0;
}

/**
 * The value `count` steps away (negative = down) on the step grid that starts at min (or 0),
 * then clamped. Off the grid, up goes to the next grid value above and down to the one below,
 * as React Aria does (7 with step 5: up 10, down 5). An empty field starts from min, or 0.
 */
export function stepNumber(value: number | null, count: number, bounds: NumberBounds): number {
	const step = bounds.step ?? 1;
	const origin = bounds.min ?? 0;
	const start = value ?? origin;
	const decimals = Math.max(countDecimals(step), countDecimals(origin));
	// Rounded first, so float noise (0.3 / 0.1 = 2.9999…) does not count as off the grid.
	const position = Number(((start - origin) / step).toFixed(9));
	const base = count > 0 ? Math.floor(position) : Math.ceil(position);
	const next = origin + (base + count) * step;
	return clampNumber(Number(next.toFixed(decimals)), bounds);
}
