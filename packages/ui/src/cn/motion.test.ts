import { afterEach, describe, expect, it, vi } from 'vitest';
import { prefersReducedMotion } from './motion.ts';

describe('prefersReducedMotion', () => {
	afterEach(() => {
		vi.unstubAllGlobals();
	});

	it('is true when the user asks for less motion', () => {
		vi.stubGlobal('matchMedia', () => ({ matches: true }));
		expect(prefersReducedMotion()).toBe(true);
	});

	it('is false when motion is allowed', () => {
		vi.stubGlobal('matchMedia', () => ({ matches: false }));
		expect(prefersReducedMotion()).toBe(false);
	});

	it('is false when matchMedia is missing', () => {
		vi.stubGlobal('matchMedia', undefined);
		expect(prefersReducedMotion()).toBe(false);
	});
});
