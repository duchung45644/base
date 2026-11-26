<script lang="ts" generics="TRow extends RowData">
	import type { RowData } from '@tanstack/svelte-table';
	import { createVirtualizer } from '@tanstack/svelte-virtual';
	import type { Snippet } from 'svelte';
	import { get } from 'svelte/store';
	import { uiText } from '../text/uiText.svelte.ts';
	import BulkBar from './BulkBar.svelte';
	import { createDataTable } from './createDataTable.svelte.ts';
	import type { BulkAction, DataColumn, RowAction, SortRule } from './dataTable.types.ts';
	import DataTableHeader from './DataTableHeader.svelte';
	import DataTableRow from './DataTableRow.svelte';
	import { mapTableKey } from './keyboard.ts';
	import {
		buildGridTemplate,
		ROW_HEIGHT_PX,
		SELECTION_COLUMN_PX,
		ACTIONS_COLUMN_PX
	} from './layout.ts';

	interface Props {
		rows: TRow[];
		columns: DataColumn<TRow>[];
		getRowId: (row: TRow) => string;
		/** Accessible name of the grid. */
		label: string;
		/** Row click and Enter. */
		onopen?: (row: TRow) => void;
		/** Items of each row's ⋮ menu. */
		rowActions?: RowAction<TRow>[];
		/** Buttons in the bar shown while rows are selected; with them, rows get checkboxes. */
		bulkActions?: BulkAction[];
		selectable?: boolean;
		/** true: rows arrive sorted by the server; header clicks only update `sorting`. */
		manualSorting?: boolean;
		pinnedColumnIds?: string[];
		sorting?: SortRule[];
		selectedIds?: string[];
		/** Widths the user dragged to, by column id — persist them if you want them kept. */
		columnSizes?: Record<string, number>;
		hiddenColumnIds?: string[];
		empty?: Snippet;
		class?: string;
	}

	let {
		rows,
		columns,
		getRowId,
		label,
		onopen,
		rowActions = [],
		bulkActions = [],
		selectable = bulkActions.length > 0,
		manualSorting = false,
		pinnedColumnIds = [],
		sorting = $bindable([]),
		selectedIds = $bindable([]),
		columnSizes = $bindable({}),
		hiddenColumnIds = $bindable([]),
		empty,
		class: className = ''
	}: Props = $props();

	const table = createDataTable<TRow>({
		rows: () => rows,
		columns: () => columns,
		getRowId: (row) => getRowId(row),
		manualSorting: () => manualSorting,
		pinnedColumnIds: () => pinnedColumnIds,
		sorting: () => sorting,
		setSorting: (next) => (sorting = next),
		selectedIds: () => selectedIds,
		setSelectedIds: (next) => (selectedIds = next),
		columnSizes: () => columnSizes,
		setColumnSizes: (next) => (columnSizes = next),
		hiddenColumnIds: () => hiddenColumnIds,
		setHiddenColumnIds: (next) => (hiddenColumnIds = next)
	});

	const columnsById = $derived(new Map(columns.map((column) => [column.id, column])));
	const modelRows = $derived(table.getRowModel().rows);
	const withActions = $derived(rowActions.length > 0);
	const sizes = $derived(table.getVisibleLeafColumns().map((column) => column.getSize()));
	const gridTemplate = $derived(buildGridTemplate(sizes, selectable, withActions));
	const gridWidth = $derived(
		sizes.reduce((sum, size) => sum + size, 0) +
			(selectable ? SELECTION_COLUMN_PX : 0) +
			(withActions ? ACTIONS_COLUMN_PX : 0)
	);

	// Prefix keeps row element ids unique when two tables share a page.
	const domPrefix = `dt-${Math.random().toString(36).slice(2, 8)}`;
	let scrollElement = $state<HTMLDivElement>();
	let activeIndex = $state(0);
	let anchorIndex = $state(0);

	// The virtual adapter is a Svelte store and does not follow getters: push changes in.
	const virtualizer = createVirtualizer<HTMLDivElement, HTMLDivElement>({
		count: 0,
		getScrollElement: () => scrollElement ?? null,
		estimateSize: () => ROW_HEIGHT_PX,
		overscan: 8
	});
	$effect(() => {
		get(virtualizer).setOptions({
			count: modelRows.length,
			getScrollElement: () => scrollElement ?? null,
			estimateSize: () => ROW_HEIGHT_PX,
			getItemKey: (index) => modelRows[index]?.id ?? index,
			overscan: 8
		});
	});

	$effect(() => {
		if (activeIndex > modelRows.length - 1) activeIndex = Math.max(0, modelRows.length - 1);
	});

	function rowDomId(index: number): string | undefined {
		const row = modelRows[index];
		return row ? `${domPrefix}-${row.id}` : undefined;
	}

	function moveTo(index: number): void {
		activeIndex = index;
		get(virtualizer).scrollToIndex(index, { align: 'auto' });
	}

	function selectRange(from: number, to: number): void {
		const [low, high] = from < to ? [from, to] : [to, from];
		const ids = modelRows.slice(low, high + 1).map((row) => row.id);
		selectedIds = [...new Set([...selectedIds, ...ids])];
	}

	function handleKeydown(event: KeyboardEvent): void {
		const action = mapTableKey(event, activeIndex, modelRows.length);
		if (action.kind === 'none') return;
		event.preventDefault();
		const active = modelRows[activeIndex];
		switch (action.kind) {
			case 'move':
				anchorIndex = action.to;
				moveTo(action.to);
				break;
			case 'extend':
				if (selectable) selectRange(anchorIndex, action.to);
				moveTo(action.to);
				break;
			case 'toggle':
				if (selectable && active) active.toggleSelected();
				break;
			case 'open':
				if (active) onopen?.(active.original);
				break;
			case 'selectAll':
				if (selectable) table.toggleAllRowsSelected(true);
				break;
			case 'clearSelection':
				selectedIds = [];
				break;
		}
	}
</script>

<div
	class="relative flex min-h-0 flex-col {className}"
	style:--dt-columns={gridTemplate}
	style:--dt-width="max({gridWidth}px, 100%)"
>
	<div
		bind:this={scrollElement}
		role="grid"
		aria-label={label}
		aria-rowcount={modelRows.length}
		aria-multiselectable={selectable || undefined}
		aria-activedescendant={rowDomId(activeIndex)}
		tabindex="0"
		class="relative min-h-0 flex-1 overflow-auto rounded-lg border border-border focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
		onkeydown={handleKeydown}
	>
		<DataTableHeader {table} {selectable} {withActions} />

		{#if modelRows.length === 0}
			<div class="flex min-h-32 items-center justify-center p-6 text-sm text-muted-foreground">
				{#if empty}{@render empty()}{:else}{uiText.current.noRows}{/if}
			</div>
		{:else}
			<div role="rowgroup" class="relative" style:height="{$virtualizer.getTotalSize()}px">
				{#each $virtualizer.getVirtualItems() as item (item.key)}
					{@const row = modelRows[item.index]}
					{#if row}
						<DataTableRow
							{row}
							{columnsById}
							domId={`${domPrefix}-${row.id}`}
							{selectable}
							actions={rowActions}
							active={item.index === activeIndex}
							top={item.start}
							onactivate={() => {
								activeIndex = item.index;
								anchorIndex = item.index;
							}}
							onopen={() => onopen?.(row.original)}
						/>
					{/if}
				{/each}
			</div>
		{/if}
	</div>

	{#if selectable && selectedIds.length > 0}
		<div class="pointer-events-none absolute inset-x-0 bottom-4 flex justify-center">
			<div class="pointer-events-auto">
				<BulkBar {selectedIds} actions={bulkActions} onclear={() => (selectedIds = [])} />
			</div>
		</div>
	{/if}
</div>
