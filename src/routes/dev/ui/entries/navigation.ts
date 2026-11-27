// Catalog pages of the navigation group, in sidebar order.
import { entry, type CatalogEntry } from '../catalogModel.ts';

export const NAVIGATION: readonly CatalogEntry[] = [
	entry(
		'navigation',
		'tabs',
		'Tabs',
		'Views of one thing. Arrow keys move between tabs; the value can live in the URL.',
		"import * as Tabs from '@eiol/ui/tabs';"
	),
	entry(
		'navigation',
		'breadcrumb',
		'Breadcrumb',
		'Where you are. A long trail folds its middle levels into a "…" menu.',
		"import { BreadcrumbTrail } from '@eiol/ui/breadcrumb';"
	)
];
