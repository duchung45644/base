// Catalog pages of the overlays group, in sidebar order.
import { entry, type CatalogEntry } from '../catalogModel.ts';

export const OVERLAYS: readonly CatalogEntry[] = [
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
		'overlays',
		'command',
		'Command',
		'A searchable list driven by the keyboard. Combobox is built on it.',
		"import * as Command from '@eiol/ui/command';"
	)
];
