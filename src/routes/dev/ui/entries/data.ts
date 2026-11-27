// Catalog pages of the data group, in sidebar order.
import { entry, type CatalogEntry } from '../catalogModel.ts';

export const DATA: readonly CatalogEntry[] = [
	entry(
		'data',
		'data-table',
		'Data table',
		'Flat table: 2,000 virtual rows, sorting, selection, filters, cell editing, columns.',
		"import { DataTable, type DataColumn } from '@eiol/ui/data-table';"
	),
	entry(
		'data',
		'data-table-tree',
		'Data table: groups and tree',
		'Grouped rows with sub-rows: drag to move, inline add, lazy children.',
		"import { DataTable, type DataColumn } from '@eiol/ui/data-table';",
		'data-table'
	),
	entry(
		'data',
		'data-table-pages',
		'Data table: pages and server mode',
		'Client pages, and a server-backed table: sort, filter and page on the server.',
		"import { DataTable, type DataColumn } from '@eiol/ui/data-table';",
		'data-table'
	)
];
