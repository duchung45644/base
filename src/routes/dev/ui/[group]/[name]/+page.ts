import { error } from '@sveltejs/kit';
import type { PageLoad } from './$types';

// The import() sits behind import.meta.env.DEV, so a production build drops the examples.
export const load: PageLoad = async ({ params }) => {
	if (import.meta.env.DEV) {
		const { findCatalogPage } = await import('../../pages.ts');
		const page = await findCatalogPage(params.group, params.name);
		if (page) return page;
	}
	error(404);
};
