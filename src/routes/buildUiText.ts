// The design system's own words (UiText), in the user's language. Every m.*() reads the active
// locale, so calling this again after a language change gives the library its new words.
import { formatFileSize, getDatePattern, getLocale, m } from '#lib/core/i18n/locale.ts';
import type { DialogText, FieldText, TableText, UiText } from '@eiol/ui/text';

/** Dialogs and confirms: close, cancel, discard changes. */
function buildDialogText(): DialogText {
	return {
		close: m.common_close(),
		cancel: m.common_cancel(),
		confirm: m.common_confirm(),
		save: m.common_save(),
		discardChangesTitle: m.common_discard_changes_title(),
		discardChangesDescription: m.common_discard_changes_description(),
		discard: m.common_discard(),
		keepEditing: m.common_keep_editing()
	};
}

/** DataTable: columns, rows, sorting, filters, paging, layout. */
function buildTableText(): TableText {
	return {
		columns: m.common_columns(),
		selectAll: m.common_select_all(),
		selectRow: m.common_select_row(),
		rowActions: m.common_row_actions(),
		noRows: m.common_no_rows(),
		clearSelection: m.common_clear_selection(),
		selectedCount: (count) => m.common_selected_count({ count }),
		expand: m.common_expand(),
		collapse: m.common_collapse(),
		loading: m.common_loading(),
		loadFailed: m.common_load_failed(),
		selectGroup: (group) => m.common_select_group({ group }),
		dragHandle: m.common_drag_handle(),
		addRow: m.common_add_row(),
		addChild: m.common_add_child(),
		newRowPlaceholder: m.common_new_row_placeholder(),
		createFailed: m.common_create_failed(),
		rowMoved: m.common_row_moved(),
		rowAdded: m.common_row_added(),
		none: m.common_none(),
		expandAll: m.common_expand_all(),
		collapseAll: m.common_collapse_all(),
		columnMenu: (header) => m.common_column_menu({ header }),
		sortAscending: m.common_sort_ascending(),
		sortDescending: m.common_sort_descending(),
		clearSort: m.common_clear_sort(),
		moveLeft: m.common_move_left(),
		moveRight: m.common_move_right(),
		pinLeft: m.common_pin_left(),
		unpin: m.common_unpin(),
		hideColumn: m.common_hide_column(),
		insertColumn: m.common_insert_column(),
		filter: m.common_filter(),
		filterColumn: (header) => m.common_filter_column({ header }),
		clearFilter: m.common_clear_filter(),
		clearFilters: m.common_clear_filters(),
		filteredCount: (shown, total) => m.common_filtered_count({ shown, total }),
		noMatches: m.common_no_matches(),
		search: m.common_search(),
		selectNone: m.common_select_none(),
		from: m.common_from(),
		to: m.common_to(),
		editFailed: m.common_edit_failed(),
		showingRange: (from, to, total) => m.common_showing_range({ from, to, total }),
		rowsPerPage: m.common_rows_per_page(),
		firstPage: m.common_first_page(),
		previousPage: m.common_previous_page(),
		nextPage: m.common_next_page(),
		lastPage: m.common_last_page(),
		page: (page) => m.common_page({ page }),
		pagination: m.common_pagination(),
		resetLayout: m.common_reset_layout(),
		open: m.common_open(),
		loadingRows: m.common_loading_rows()
	};
}

/** Fields and the smaller parts: dates, search, files, tags, kanban, notifications. */
function buildFieldText(): FieldText {
	return {
		undo: m.common_undo(),
		breadcrumb: m.common_breadcrumb(),
		showHiddenPath: m.common_show_hidden_path(),
		morePeople: (count) => m.common_more_people({ count }),
		moveCard: (card, column) => m.common_move_card({ card, column }),
		columnCount: (column, count) => m.common_column_count({ column, count }),
		mentionSuggestions: m.common_mention_suggestions(),
		resizeHandle: m.common_resize_handle(),
		locale: getLocale(),
		datePattern: getDatePattern(),
		chooseDate: m.common_choose_date(),
		clearDate: m.common_clear_date(),
		clearSearch: m.common_clear_search(),
		searchPlaceholder: m.common_search_placeholder(),
		increase: m.common_increase(),
		decrease: m.common_decrease(),
		showPassword: m.common_show_password(),
		hidePassword: m.common_hide_password(),
		pickColour: m.common_pick_colour(),
		previousMonth: m.common_previous_month(),
		nextMonth: m.common_next_month(),
		dateInvalid: (pattern) => m.common_date_invalid({ pattern }),
		dateTooEarly: (date) => m.common_date_too_early({ date }),
		dateTooLate: (date) => m.common_date_too_late({ date }),
		choose: m.common_choose(),
		noResults: m.common_no_results(),
		searchFailed: m.common_search_failed(),
		dropFilesHere: m.common_drop_files_here(),
		chooseFiles: m.common_choose_files(),
		chosenFiles: m.common_chosen_files(),
		removeFile: (name) => m.common_remove_file({ name }),
		fileTypeNotAllowed: (name) => m.common_file_type_not_allowed({ name }),
		fileTooLarge: (name, max) => m.common_file_too_large({ name, max }),
		tooManyFiles: (max) => m.common_too_many_files({ max }),
		formatFileSize,
		edit: m.common_edit(),
		changeStatus: m.common_change_status(),
		addTag: m.common_add_tag(),
		removeTag: (tag) => m.common_remove_tag({ tag }),
		unread: m.common_unread(),
		markAsRead: m.common_mark_as_read()
	};
}

export function buildUiText(): UiText {
	return { ...buildDialogText(), ...buildTableText(), ...buildFieldText() };
}
