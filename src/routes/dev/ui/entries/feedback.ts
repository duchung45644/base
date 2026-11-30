// Catalog pages of the feedback group, in sidebar order.
import { entry, type CatalogEntry } from '../catalogModel.ts';

export const FEEDBACK: readonly CatalogEntry[] = [
	entry(
		'feedback',
		'alert',
		'Alert',
		'A message in the page: information, success, warning or an error.',
		"import * as Alert from '@eiol/ui/alert';"
	),
	entry(
		'feedback',
		'spinner',
		'Spinner',
		'Work in progress where a skeleton does not fit: a button, a next page.',
		"import { Spinner } from '@eiol/ui/spinner';"
	),
	entry(
		'feedback',
		'kbd',
		'Kbd',
		'A key or shortcut, as in Ctrl K.',
		"import * as Kbd from '@eiol/ui/kbd';"
	)
];
