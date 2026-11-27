// Every page of the @eiol/ui catalog, by group in sidebar order.
import { entry, type CatalogEntry } from './catalogModel.ts';

export const CATALOG: readonly CatalogEntry[] = [
	entry(
		'overlays',
		'dialog',
		'Dialog',
		'A modal window for a task that needs focus.',
		"import * as Dialog from '@eiol/ui/dialog';"
	),
	entry(
		'overlays',
		'alert-dialog',
		'Alert dialog',
		'A modal question that must be answered; no outside-click close.',
		"import * as AlertDialog from '@eiol/ui/alert-dialog';"
	),
	entry(
		'overlays',
		'confirm',
		'Confirm',
		'await confirm({…}) → boolean. The alert dialog, called like a function.',
		"import { confirm } from '@eiol/ui/confirm';"
	),
	entry(
		'overlays',
		'form-dialog',
		'Form dialog',
		'A dialog holding a form; asks before discarding unsaved changes.',
		"import { FormDialog } from '@eiol/ui/form-dialog';"
	),
	entry(
		'overlays',
		'popover',
		'Popover',
		'Rich content anchored to a trigger, closed by outside click or Esc.',
		"import * as Popover from '@eiol/ui/popover';"
	),
	entry(
		'overlays',
		'tooltip',
		'Tooltip',
		'A short label on hover or focus. Never the only place of information.',
		"import * as Tooltip from '@eiol/ui/tooltip';"
	),
	entry(
		'overlays',
		'dropdown-menu',
		'Dropdown menu',
		'A menu of actions or choices: items, checkboxes, radios, sub-menus.',
		"import * as DropdownMenu from '@eiol/ui/dropdown-menu';"
	),
	entry(
		'overlays',
		'sonner',
		'Toast',
		'Short, non-blocking feedback. <Toaster /> is mounted once in the root layout.',
		"import { toast } from '@eiol/ui/sonner';"
	),
	entry(
		'overlays',
		'sheet',
		'Sheet',
		'A side panel over the page: right, left or bottom, in five sizes. Hosts the task peek.',
		"import * as Sheet from '@eiol/ui/sheet';"
	),
	entry(
		'overlays',
		'hover-card',
		'Hover card',
		'A preview of a person or a link on hover or focus; never holds the only way to act.',
		"import * as HoverCard from '@eiol/ui/hover-card';"
	),
	entry(
		'overlays',
		'context-menu',
		'Context menu',
		'The right-click menu of an item; the same actions are also in a visible menu.',
		"import * as ContextMenu from '@eiol/ui/context-menu';"
	),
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
		'forms',
		'button',
		'Button',
		'Every action. Variants by weight, sizes by density.',
		"import { Button } from '@eiol/ui/button';"
	),
	entry(
		'forms',
		'input',
		'Input',
		'A single-line text field.',
		"import { Input } from '@eiol/ui/input';"
	),
	entry(
		'forms',
		'label',
		'Label',
		'Names a control; clicking it focuses the control.',
		"import { Label } from '@eiol/ui/label';"
	),
	entry(
		'forms',
		'select',
		'Select',
		'Pick one value from a short list.',
		"import * as Select from '@eiol/ui/select';"
	),
	entry(
		'forms',
		'checkbox',
		'Checkbox',
		'On, off or mixed; for a choice that is saved with a form.',
		"import { Checkbox } from '@eiol/ui/checkbox';"
	),
	entry(
		'forms',
		'switch',
		'Switch',
		'On or off, taking effect at once.',
		"import { Switch } from '@eiol/ui/switch';"
	),
	entry(
		'display',
		'badge',
		'Badge',
		'A small label: a status, a count, a tag.',
		"import { Badge } from '@eiol/ui/badge';"
	),
	entry(
		'display',
		'avatar',
		'Avatar',
		'A person: picture, or initials when there is none.',
		"import * as Avatar from '@eiol/ui/avatar';"
	),
	entry(
		'display',
		'card',
		'Card',
		'A framed block with header, content and footer.',
		"import * as Card from '@eiol/ui/card';"
	),
	entry(
		'display',
		'separator',
		'Separator',
		'A thin line between groups, horizontal or vertical.',
		"import { Separator } from '@eiol/ui/separator';"
	),
	entry(
		'display',
		'skeleton',
		'Skeleton',
		'The shape of content that is still loading.',
		"import { Skeleton } from '@eiol/ui/skeleton';"
	),
	entry(
		'display',
		'empty-state',
		'Empty state',
		'Icon, what is missing, what to do, and one primary action.',
		"import { EmptyState } from '@eiol/ui/empty';",
		'empty'
	),
	entry(
		'display',
		'progress',
		'Progress',
		'How far along: a bar with a value, or a pulse when the end is unknown.',
		"import { Progress } from '@eiol/ui/progress';"
	),
	entry(
		'display',
		'avatar-group',
		'Avatar group',
		'Overlapping avatars; the rest as "+N" with their names on hover or focus.',
		"import { AvatarStack } from '@eiol/ui/avatar';",
		'avatar'
	),
	entry(
		'display',
		'scroll-area',
		'Scroll area',
		'A scrolling box with thin scrollbars that look the same on every system.',
		"import { ScrollArea } from '@eiol/ui/scroll-area';"
	),
	entry(
		'display',
		'resizable',
		'Resizable',
		'Panes split by a handle: drag or arrow keys; sizes are bindable.',
		"import * as Resizable from '@eiol/ui/resizable';"
	),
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
		'foundations',
		'colours',
		'Colours',
		'Every token, with its contrast against the background in the current theme.'
	),
	entry('foundations', 'typography', 'Typography', 'Text sizes, weights and tones in use.'),
	entry(
		'foundations',
		'theme',
		'Theme',
		'Light, dark, or follow the system (mode-watcher, the .dark class).',
		"import { setMode, mode } from '@eiol/ui/theme';",
		'theme'
	),
	entry(
		'foundations',
		'language',
		'Language',
		'Vietnamese and English; the design system takes its words from setUiText().',
		"import { setUiText } from '@eiol/ui/text';",
		'text'
	)
];
