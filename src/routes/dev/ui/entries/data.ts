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
	),
	entry(
		'data',
		'timeline',
		'Timeline',
		'Activity of one item: a tone dot or an icon on a line, with an optional body per event.',
		"import { Timeline, type TimelineItem } from '@eiol/ui/timeline';"
	),
	entry(
		'data',
		'kanban',
		'Kanban board',
		'Columns of cards: drag or Alt+Arrow keys move a card; the caller owns the order.',
		"import { KanbanBoard, type BoardCard } from '@eiol/ui/kanban';"
	),
	entry(
		'data',
		'notification-item',
		'Notification item',
		'A notification row with unread state, avatar, link and mark-as-read action.',
		"import { NotificationItem } from '@eiol/ui/notification';",
		'notification'
	)
];
