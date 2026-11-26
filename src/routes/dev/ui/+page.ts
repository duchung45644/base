import { error } from '@sveltejs/kit';

// A workbench for the design system: every shared part, to click through and to test.
// Development only — a production build answers 404.
export function load(): void {
	if (!import.meta.env.DEV) error(404);
}
