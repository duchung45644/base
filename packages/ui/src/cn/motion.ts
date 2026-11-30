// Svelte transitions run in JS, so the CSS reduced-motion rule cannot stop them: callers must
// zero their durations. matchMedia is absent during SSR and in workers, where no motion runs.
export const MOTION_MS = { fast: 150, panel: 200 } as const;

export function prefersReducedMotion(): boolean {
	if (typeof matchMedia !== 'function') return false;
	return matchMedia('(prefers-reduced-motion: reduce)').matches;
}
