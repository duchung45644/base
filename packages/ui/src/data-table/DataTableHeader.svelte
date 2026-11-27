<script lang="ts" generics="TRow extends RowData">
	import type { RowData } from '@tanstack/svelte-table';
	import ArrowDown from '@lucide/svelte/icons/arrow-down';
	import ArrowUp from '@lucide/svelte/icons/arrow-up';
	import ChevronRight from '@lucide/svelte/icons/chevron-right';
	import { Checkbox } from '../checkbox/index.ts';
	import { uiText } from '../text/uiText.svelte.ts';
	import type { DataTableModel } from './createDataTable.svelte.ts';
	import ColumnPicker from './ColumnPicker.svelte';
	import { buildPinnedStyle } from './layout.ts';

	interface Props {
		table: DataTableModel<TRow>;
		selectable: boolean;
		withActions: boolean;
		/** Selected rows among the visible ones: select-all covers only what is on screen. */
		selectedCount: number;
		rowCount: number;
		onselectall: (selected: boolean) => void;
		/** Expand/collapse-all toggle at the start of the first column; absent = none. */
		foldAll?: { expanded: boolean; toggle: () => void };
	}

	let { table, selectable, withActions, selectedCount, rowCount, onselectall, foldAll }: Props =
		$props();

	const headers = $derived(table.getHeaderGroups()[0]?.headers ?? []);
	const allSelected = $derived(rowCount > 0 && selectedCount === rowCount);
	const someSelected = $derived(selectedCount > 0);
</script>

<div
	role="row"
	aria-rowindex={1}
	class="sticky top-0 z-10 grid border-b border-border bg-muted/60 text-xs font-medium text-muted-foreground backdrop-blur"
	style:grid-template-columns="var(--dt-columns)"
	style:width="var(--dt-width)"
>
	{#if selectable}
		<div
			role="columnheader"
			class="sticky left-0 z-20 flex items-center justify-center bg-muted/60"
		>
			<Checkbox
				aria-label={uiText.current.selectAll}
				checked={allSelected}
				indeterminate={someSelected && !allSelected}
				onCheckedChange={() => onselectall(!allSelected)}
			/>
		</div>
	{/if}

	{#each headers as header, headerIndex (header.id)}
		{@const column = header.column}
		{@const sorted = column.getIsSorted()}
		<div
			role="columnheader"
			aria-sort={sorted === 'asc' ? 'ascending' : sorted === 'desc' ? 'descending' : 'none'}
			class="relative flex h-9 items-center border-r border-border/60 bg-muted/60 px-3 last:border-r-0"
			style={buildPinnedStyle(column.getIsPinned() ? column.getStart('start') : false, selectable)}
		>
			{#if foldAll && headerIndex === 0}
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
			{#if column.getCanSort()}
				<button
					type="button"
					class="flex min-w-0 items-center gap-1 truncate hover:text-foreground"
					onclick={column.getToggleSortingHandler()}
				>
					<span class="truncate">{column.columnDef.header}</span>
					{#if sorted === 'asc'}<ArrowUp class="size-3.5" />{:else if sorted === 'desc'}<ArrowDown
							class="size-3.5"
						/>{/if}
				</button>
			{:else}
				<span class="truncate">{column.columnDef.header}</span>
			{/if}
			<!-- Resize handle: TanStack's handler tells mouse from touch, so both events are wired. -->
			<div
				role="presentation"
				class="absolute top-0 right-0 h-full w-1.5 cursor-col-resize touch-none select-none hover:bg-ring/60 data-[resizing=true]:bg-ring"
				data-resizing={column.getIsResizing()}
				onmousedown={header.getResizeHandler()}
				ontouchstart={header.getResizeHandler()}
			></div>
		</div>
	{/each}

	{#if withActions}
		<div role="columnheader" class="flex items-center justify-center">
			<ColumnPicker {table} />
		</div>
	{/if}
</div>
