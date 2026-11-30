// Words the design system shows on its own (Close, Cancel, Discard…). ui/ may not import
// core/i18n, so the app hands them over once at start (routes/+layout.svelte) and every ui
// component reads them here. English fallbacks only cover tests that mount a part alone.

/** Dialogs and confirms. */
export interface DialogText {
	close: string;
	cancel: string;
	confirm: string;
	save: string;
	discardChangesTitle: string;
	discardChangesDescription: string;
	discard: string;
	keepEditing: string;
}

/** DataTable: columns, rows, sorting, filters, paging, layout. */
export interface TableText {
	columns: string;
	selectAll: string;
	selectRow: string;
	rowActions: string;
	noRows: string;
	clearSelection: string;
	/** "3 selected" — a function, since the number sits inside the sentence. */
	selectedCount: (count: number) => string;
	expand: string;
	collapse: string;
	loading: string;
	loadFailed: string;
	/** Label of a group's "select all in group" checkbox. */
	selectGroup: (group: string) => string;
	dragHandle: string;
	addRow: string;
	addChild: string;
	newRowPlaceholder: string;
	createFailed: string;
	/** Read out by screen readers after a move or a create. */
	rowMoved: string;
	rowAdded: string;
	/** Label of the group of rows that have no value. */
	none: string;
	expandAll: string;
	collapseAll: string;
	columnMenu: (header: string) => string;
	sortAscending: string;
	sortDescending: string;
	clearSort: string;
	moveLeft: string;
	moveRight: string;
	pinLeft: string;
	unpin: string;
	hideColumn: string;
	insertColumn: string;
	filter: string;
	filterColumn: (header: string) => string;
	clearFilter: string;
	clearFilters: string;
	filteredCount: (shown: number, total: number) => string;
	noMatches: string;
	search: string;
	selectNone: string;
	from: string;
	to: string;
	editFailed: string;
	/** "Showing 26–50 of 300" — the rows on this page and the total. */
	showingRange: (from: number, to: number, total: number) => string;
	rowsPerPage: string;
	firstPage: string;
	previousPage: string;
	nextPage: string;
	lastPage: string;
	page: (page: number) => string;
	pagination: string;
	resetLayout: string;
	open: string;
	loadingRows: string;
	/** The action of a toast raised after a delete or a move. */
}

/** Fields and smaller parts: dates, search, files, tags, kanban, notifications. */
export interface FieldText {
	undo: string;
	/** Name of the breadcrumb landmark. */
	breadcrumb: string;
	/** The "…" of a breadcrumb whose middle levels are folded into a menu. */
	showHiddenPath: string;
	/** "3 more people" — the "+3" at the end of an avatar group. */
	morePeople: (count: number) => string;
	/** Read out after a card moves between columns. */
	moveCard: (card: string, column: string) => string;
	/** Screen reader name of a kanban column with its card count. */
	columnCount: (column: string, count: number) => string;
	/** Label of the mention suggestion list. */
	mentionSuggestions: string;
	resizeHandle: string;
	/** BCP 47 tag of the user's language: month and weekday names in calendars. */
	locale: string;
	/** How the user types a date, e.g. 'dd/mm/yyyy' (vi) or 'mm/dd/yyyy' (en); from the app's locale. */
	datePattern: string;
	chooseDate: string;
	clearDate: string;
	clearSearch: string;
	searchPlaceholder: string;
	increase: string;
	decrease: string;
	showPassword: string;
	hidePassword: string;
	pickColour: string;
	previousMonth: string;
	nextMonth: string;
	dateInvalid: (pattern: string) => string;
	dateTooEarly: (date: string) => string;
	dateTooLate: (date: string) => string;
	/** A picker's empty trigger when the caller gives no placeholder. */
	choose: string;
	noResults: string;
	searchFailed: string;
	dropFilesHere: string;
	chooseFiles: string;
	chosenFiles: string;
	removeFile: (name: string) => string;
	fileTypeNotAllowed: (name: string) => string;
	fileTooLarge: (name: string, max: string) => string;
	tooManyFiles: (max: number) => string;
	/** 1.5 MB / 1,5 MB: numbers are the app's to format. */
	formatFileSize: (bytes: number) => string;
	edit: string;
	changeStatus: string;
	addTag: string;
	removeTag: (tag: string) => string;
	unread: string;
	markAsRead: string;
}

export type UiText = DialogText & TableText & FieldText;

class UiTextStore {
	current = $state<UiText>({
		close: 'Close',
		cancel: 'Cancel',
		confirm: 'Confirm',
		save: 'Save',
		discardChangesTitle: 'Discard changes?',
		discardChangesDescription: 'What you entered will be lost.',
		discard: 'Discard',
		keepEditing: 'Keep editing',
		columns: 'Columns',
		selectAll: 'Select all',
		selectRow: 'Select row',
		rowActions: 'Row actions',
		noRows: 'Nothing here yet',
		clearSelection: 'Clear selection',
		selectedCount: (count) => `${count} selected`,
		expand: 'Expand',
		collapse: 'Collapse',
		loading: 'Loading…',
		loadFailed: 'Could not load. Open again to retry.',
		selectGroup: (group) => `Select all in ${group}`,
		dragHandle: 'Drag to move',
		addRow: 'Add row',
		addChild: 'Add sub-row',
		newRowPlaceholder: 'Type a name, then Enter',
		createFailed: 'Could not save. Press Enter to try again.',
		rowMoved: 'Row moved',
		rowAdded: 'Row added',
		none: '(None)',
		expandAll: 'Expand all',
		collapseAll: 'Collapse all',
		columnMenu: (header) => `${header}: column options`,
		sortAscending: 'Sort ascending',
		sortDescending: 'Sort descending',
		clearSort: 'Clear sort',
		moveLeft: 'Move left',
		moveRight: 'Move right',
		pinLeft: 'Pin to the left',
		unpin: 'Unpin',
		hideColumn: 'Hide column',
		insertColumn: 'Insert column',
		filter: 'Filter',
		filterColumn: (header) => `Filter ${header}`,
		clearFilter: 'Clear',
		clearFilters: 'Clear filters',
		filteredCount: (shown, total) => `${shown} of ${total} rows`,
		noMatches: 'No rows match the filters',
		search: 'Search',
		selectNone: 'Select none',
		from: 'From',
		to: 'To',
		editFailed: 'Could not save the change',
		showingRange: (from, to, total) => `Showing ${from}–${to} of ${total}`,
		rowsPerPage: 'Rows per page',
		firstPage: 'First page',
		previousPage: 'Previous page',
		nextPage: 'Next page',
		lastPage: 'Last page',
		page: (page) => `Page ${page}`,
		pagination: 'Pagination',
		resetLayout: 'Reset layout',
		open: 'Open',
		loadingRows: 'Loading rows…',
		undo: 'Undo',
		breadcrumb: 'Breadcrumb',
		showHiddenPath: 'Show hidden levels',
		morePeople: (count) => `${count} more people`,
		moveCard: (card, column) => `${card} moved to ${column}`,
		columnCount: (column, count) => `${column}, ${count} cards`,
		mentionSuggestions: 'People to mention',
		resizeHandle: 'Drag to resize',
		locale: 'en',
		datePattern: 'mm/dd/yyyy',
		chooseDate: 'Choose date',
		clearDate: 'Clear date',
		clearSearch: 'Clear search',
		searchPlaceholder: 'Search',
		increase: 'Increase',
		decrease: 'Decrease',
		showPassword: 'Show password',
		hidePassword: 'Hide password',
		pickColour: 'Pick a colour',
		previousMonth: 'Previous month',
		nextMonth: 'Next month',
		dateInvalid: (pattern) => `Enter a date as ${pattern}`,
		dateTooEarly: (date) => `Pick ${date} or later`,
		dateTooLate: (date) => `Pick ${date} or earlier`,
		choose: 'Select…',
		noResults: 'No results',
		searchFailed: 'Could not search. Type again to retry.',
		dropFilesHere: 'Drag files here, or',
		chooseFiles: 'Choose files',
		chosenFiles: 'Chosen files',
		removeFile: (name) => `Remove ${name}`,
		fileTypeNotAllowed: (name) => `${name}: this type of file is not accepted`,
		fileTooLarge: (name, max) => `${name}: larger than ${max}`,
		tooManyFiles: (max) => `At most ${max} files`,
		formatFileSize: (bytes) => `${bytes} B`,
		edit: 'Edit',
		changeStatus: 'Change status',
		addTag: 'Add a tag',
		removeTag: (tag) => `Remove ${tag}`,
		unread: 'Unread',
		markAsRead: 'Mark as read'
	});
}

export const uiText = new UiTextStore();

export function setUiText(text: UiText): void {
	uiText.current = text;
}
