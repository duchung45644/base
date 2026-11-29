// The shape of the @eiol/ui catalog: its groups and what an entry holds.

export const CATALOG_GROUPS = [
	'overlays',
	'navigation',
	'forms',
	'fields',
	'display',
	'feedback',
	'data',
	'entities',
	'foundations'
] as const;
export type CatalogGroup = (typeof CATALOG_GROUPS)[number];

export const GROUP_TITLES: Record<CatalogGroup, string> = {
	overlays: 'Overlays',
	navigation: 'Navigation',
	forms: 'Forms',
	fields: 'Fields',
	display: 'Display',
	feedback: 'Feedback',
	data: 'Data',
	entities: 'Entities',
	foundations: 'Foundations'
};

export interface CatalogEntry {
	/** URL segment and page file name: pages/<PascalCase id>Page.svelte. */
	id: string;
	group: CatalogGroup;
	title: string;
	description: string;
	/** The packages/ui/src folder the page shows; foundations pages show none. */
	component?: string;
	/** The line to copy into a screen. */
	importLine?: string;
}

export const entry = (
	group: CatalogGroup,
	id: string,
	title: string,
	description: string,
	importLine?: string,
	component: string | undefined = importLine ? id : undefined
): CatalogEntry => ({ id, group, title, description, component, importLine });
