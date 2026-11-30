// Paths of the public site's pages (marketing and legal, sitemap S-P9). The pages themselves come
// later, so there is no typed route for resolve() yet and these links lead to the 404 page until
// each page exists. When a page is built, its link switches to resolve('/(public)/<page>') and
// leaves this list.
export const PUBLIC_SITE_PATHS = {
	product: '/product',
	resources: '/resources',
	pricing: '/pricing',
	about: '/about',
	contact: '/contact',
	privacy: '/privacy',
	terms: '/terms',
	cookies: '/cookies',
	security: '/security',
	status: '/status'
} as const;
