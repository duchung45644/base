import { error } from '@sveltejs/kit';

// The @eiol/ui catalog is for development only — every page under /dev/ui answers 404 in a
// production build.
export function load(): void {
	if (!import.meta.env.DEV) error(404);
}
