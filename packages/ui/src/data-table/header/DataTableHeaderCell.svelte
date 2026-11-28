<script lang="ts" generics="TRow extends RowData">
	import type { Header, RowData } from '@tanstack/svelte-table';
	import ArrowDown from '@lucide/svelte/icons/arrow-down';
	import ArrowUp from '@lucide/svelte/icons/arrow-up';
	import ChevronRight from '@lucide/svelte/icons/chevron-right';
	import { uiText } from '../../text/uiText.svelte.ts';
	import type { ColumnControls } from './columnControls.svelte.ts';
	import type { ColumnDrag } from './columnDrag.svelte.ts';
	import ColumnFilter from '../filters/ColumnFilter.svelte';
	import ColumnMenu from './ColumnMenu.svelte';
	import type { DataTableFeatures } from '../createDataTable.svelte.ts';
	import type { DataColumn } from '../dataTable.types.ts';
	import HeaderInsert from './HeaderInsert.svelte';
	import { buildPinnedStyle } from '../body/layout.ts';

	// One column header: sort button, filter, ⋯ menu, resize handle, the "+" on its border.
	// Pressing the label and moving drags the column (columnDrag.svelte.ts).
	interface Props {
		header: Header<DataTableFeatures, TRow, unknown>;
		column: DataColumn<TRow>;
		controls: ColumnControls<TRow>;
		drag: ColumnDrag;
		selectable: boolean;
		/** Expand/collapse-all toggle, on the first column only. */
		foldAll?: { expanded: boolean; toggle: () => void };
	}

	let { header, column, controls, drag, selectable, foldAll }: Props = $props();

	const model = $derived(header.column);
	const sorted = $derived(model.getIsSorted());
	const pinned = $derived(model.getIsPinned() !== false);
	let filterOpen = $state(false);

	function sort(descending: boolean | undefined): void {
		if (descending === undefined) model.clearSorting();
		else model.toggleSorting(descending, false);
	}
</script>

<div
	role="columnheader"
	aria-sort={sorted === 'asc' ? 'ascending' : sorted === 'desc' ? 'descending' : 'none'}
	class="group/header relative flex h-9 items-center gap-0.5 border-r border-separator/50 bg-surface-secondary px-3 last:border-r-0 data-[dragging=true]:opacity-50"
	style={buildPinnedStyle(pinned ? model.getStart('start') : false, selectable)}
	data-column-id={column.id}
	data-dragging={drag.draggingId === column.id}
>
	{#if foldAll}
		{@const text = foldAll.expanded ? uiText.current.collapseAll : uiText.current.expandAll}
		<button
			type="button"
			aria-label={text}
			aria-expanded={foldAll.expanded}
			title={text}
			data-testid="fold-all"
			class="mr-1 -ml-1 flex size-6 shrink-0 items-center justify-center rounded-md hover:bg-background hover:text-foreground"
			onclick={foldAll.toggle}
		>
			<ChevronRight
				class="size-4 transition-transform {foldAll.expanded ? 'rotate-90' : ''}"
				aria-hidden="true"
			/>
		</button>
	{/if}
	<!-- Pressing the label starts a drag; the keyboard way is the menu's Move left / right. -->
	<div
		role="none"
		class="flex min-w-0 flex-1 touch-none items-center {pinned ? '' : 'cursor-grab'}"
		onpointerdown={(event) => drag.start(event, column.id)}
	>
		{#if model.getCanSort()}
			<button
				type="button"
				class="flex min-w-0 items-center gap-1 truncate hover:text-foreground"
				onclick={model.getToggleSortingHandler()}
			>
				<span class="truncate">{column.header}</span>
				{#if sorted === 'asc'}<ArrowUp class="size-3.5" />{:else if sorted === 'desc'}<ArrowDown
						class="size-3.5"
					/>{/if}
			</button>
		{:else}
			<span class="truncate">{column.header}</span>
		{/if}
	</div>
	{#if column.filter}
		<ColumnFilter {column} {controls} bind:open={filterOpen} />
	{/if}
	<ColumnMenu
		{column}
		{controls}
		sortable={model.getCanSort()}
		{sorted}
		hideable={model.getCanHide()}
		onsort={sort}
		onfilter={() => (filterOpen = true)}
	/>
	<!-- Resize handle: TanStack's handler tells mouse from touch, so both events are wired. -->
	<div
		role="presentation"
		class="absolute top-0 right-0 h-full w-1.5 cursor-col-resize touch-none select-none hover:bg-focus/60 data-[resizing=true]:bg-focus"
		data-resizing={model.getIsResizing()}
		onmousedown={header.getResizeHandler()}
		ontouchstart={header.getResizeHandler()}
	></div>
	{#if controls.hiddenColumns.length > 0}
		<HeaderInsert
			hidden={controls.hiddenColumns}
			oninsert={(id) => controls.insertAfter(id, column.id)}
		/>
	{/if}
</div>
