// The @eiol/ui catalog: one entry per page under /dev/ui/<group>/<id>. catalog.test.ts fails
// when a folder of packages/ui/src has no entry, so a new component cannot skip its page.

export const CATALOG_GROUPS = ['overlays', 'forms', 'display', 'data', 'foundations'] as const;
export type CatalogGroup = (typeof CATALOG_GROUPS)[number];

export const GROUP_TITLES: Record<CatalogGroup, string> = {
	overlays: 'Overlays',
	forms: 'Forms',
	display: 'Display',
	data: 'Data',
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

const entry = (
	group: CatalogGroup,
	id: string,
	title: string,
	description: string,
	importLine?: string,
	component: string | undefined = importLine ? id : undefined
): CatalogEntry => ({ id, group, title, description, component, importLine });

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
		'command',
		'Command',
		'A searchable list driven by the keyboard. Combobox is built on it.',
		"import * as Command from '@eiol/ui/command';"
	),
	entry(
		'overlays',
		'sonner',
		'Toast',
		'Short, non-blocking feedback. <Toaster /> is mounted once in the root layout.',
		"import { toast } from '@eiol/ui/sonner';"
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
		'textarea',
		'Textarea',
		'Multi-line text. Fixed height that scrolls, or autoGrow with an optional maxRows.',
		"import { Textarea } from '@eiol/ui/textarea';"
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
		'radio-group',
		'Radio group',
		'Pick one of a few options, all visible. Arrow keys move the choice.',
		"import * as RadioGroup from '@eiol/ui/radio-group';"
	),
	entry(
		'forms',
		'date-picker',
		'Date picker',
		'One date or a range: type it (dd/mm/yyyy in Vietnamese) or pick it; min, max, clear.',
		"import { DatePicker, DateRangePicker } from '@eiol/ui/date-picker';"
	),
	entry(
		'forms',
		'combobox',
		'Combobox',
		'Search and pick one or several values from a long list, local or from a server search.',
		"import { Combobox, MultiCombobox } from '@eiol/ui/combobox';"
	),
	entry(
		'forms',
		'file-upload',
		'File upload',
		'Pick or drop files, with type, size and count limits. Collects File objects; never uploads.',
		"import { FileUpload } from '@eiol/ui/file-upload';"
	),
	entry(
		'forms',
		'switch',
		'Switch',
		'On or off, taking effect at once.',
		"import { Switch } from '@eiol/ui/switch';"
	),
	entry(
		'forms',
		'form-field',
		'Form field',
		'Label, control, description and error, wired for screen readers. The base of every form.',
		"import { FormField } from '@eiol/ui/form-field';"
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
		'calendar',
		'Calendar',
		'A month grid. In forms, use Date picker, which wraps it.',
		"import { Calendar } from '@eiol/ui/calendar';"
	),
	entry(
		'display',
		'range-calendar',
		'Range calendar',
		'A grid for a start and an end date. In forms, use Date picker.',
		"import { RangeCalendar } from '@eiol/ui/range-calendar';"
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

/** pages/<PascalCase id>Page.svelte — the file that holds an entry's examples. */
export function buildPageFileName(id: string): string {
	const pascal = id.replace(/(^|-)([a-z])/g, (_match, _separator, letter: string) =>
		letter.toUpperCase()
	);
	return `${pascal}Page.svelte`;
}

export function findCatalogEntry(group: string, id: string): CatalogEntry | undefined {
	return CATALOG.find((item) => item.group === group && item.id === id);
}

/** Case-insensitive match on title, id and description; an empty query matches everything. */
export function filterCatalog(query: string): CatalogEntry[] {
	const needle = query.trim().toLowerCase();
	if (!needle) return [...CATALOG];
	return CATALOG.filter((item) =>
		[item.title, item.id, item.description].some((text) => text.toLowerCase().includes(needle))
	);
}
