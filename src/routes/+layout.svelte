<script lang="ts">
	import '../app.css';
	import { ModeWatcher } from 'mode-watcher';
	import favicon from '#lib/assets/favicon.svg';
	import { m } from '#lib/core/i18n/locale.ts';
	import { ConfirmHost } from '#lib/ui/confirm/index.ts';
	import { Toaster } from '#lib/ui/sonner/index.ts';
	import { setUiText } from '#lib/ui/text/index.ts';
	import type { LayoutProps } from './$types';

	let { children }: LayoutProps = $props();

	// The design system's own words, in the user's language (a language change reloads the app).
	setUiText({
		close: m.common_close(),
		cancel: m.common_cancel(),
		confirm: m.common_confirm(),
		save: m.common_save(),
		discardChangesTitle: m.common_discard_changes_title(),
		discardChangesDescription: m.common_discard_changes_description(),
		discard: m.common_discard(),
		keepEditing: m.common_keep_editing(),
		columns: m.common_columns(),
		selectAll: m.common_select_all(),
		selectRow: m.common_select_row(),
		rowActions: m.common_row_actions(),
		noRows: m.common_no_rows(),
		clearSelection: m.common_clear_selection(),
		selectedCount: (count) => m.common_selected_count({ count })
	});
</script>

<svelte:head>
	<link rel="icon" href={favicon} />
</svelte:head>

<ModeWatcher />
<Toaster />
<ConfirmHost />
{@render children()}
