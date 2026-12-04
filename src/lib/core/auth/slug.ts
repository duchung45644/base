// Workspace addresses are part of the URL (sitemap rule 2), so they are normalized before the
// availability check and before the create call; the backend validates the same reserved list.
const MAX_SLUG_LENGTH = 40;

export const RESERVED_SLUGS = [
	'login',
	'signup',
	'logout',
	'forgot-password',
	'reset-password',
	'verify-email',
	'oauth',
	'invite',
	'join',
	'meet',
	'account',
	'new',
	'workspaces',
	'settings',
	'admin',
	'api',
	'dev',
	'pricing',
	'privacy',
	'terms',
	'about',
	'product',
	'resources',
	'payment',
	'help',
	'assets',
	'static',
	'_app',
	'health',
	'favicon.ico',
	'robots.txt'
] as const;

const RESERVED_SLUG_SET = new Set<string>(RESERVED_SLUGS);

/** A URL-safe address of at most 40 characters, or an empty string when nothing is left. */
export function buildSlug(name: string): string {
	return name
		.toLowerCase()
		.normalize('NFD')
		.replace(/\p{M}/gu, '')
		.replace(/đ/g, 'd')
		.replace(/[^a-z0-9]+/g, '-')
		.slice(0, MAX_SLUG_LENGTH)
		.replace(/^-+|-+$/g, '');
}

/** True for a first segment the app or its static assets own (sitemap rule 7). */
export function isReservedSlug(slug: string): boolean {
	return RESERVED_SLUG_SET.has(slug.toLowerCase());
}
