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
	),
	entry(
		'navigation',
		'sidebar',
		'Sidebar',
		"The app's main navigation: workspace sections, collapsible to icons.",
		"import * as Sidebar from '@eiol/ui/sidebar';"
	),
	entry(
		'navigation',
		'collapsible',
		'Collapsible',
		'Shows or hides a section in place.',
		"import * as Collapsible from '@eiol/ui/collapsible';"
	),
	entry(
		'navigation',
		'accordion',
		'Accordion',
		'Questions that open one at a time, or several when you need them.',
		"import * as Accordion from '@eiol/ui/accordion';"
	),
	entry(
		'navigation',
		'button-group',
		'Button group',
		'Buttons that read as one choice, or a toolbar of related actions.',
		"import * as ButtonGroup from '@eiol/ui/button-group';"
	),
	entry(
		'navigation',
		'toggle',
		'Toggle',
		'One on/off button, such as Hide done.',
		"import { Toggle } from '@eiol/ui/toggle';"
	),
	entry(
		'navigation',
		'toggle-group',
		'Toggle group',
		'Pick one view (List, Board, Plan) or several options.',
		"import * as ToggleGroup from '@eiol/ui/toggle-group';"
	),
	entry(
		'navigation',
		'pagination',
		'Pagination',
		'Pages of a long list: numbers with gaps, first/last, and an optional page size.',
		"import { Pagination } from '@eiol/ui/pagination';"
	)
];
