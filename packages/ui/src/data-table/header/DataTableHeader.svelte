<script lang="ts" generics="TRow extends RowData">
	import type { RowData } from '@tanstack/svelte-table';
	import { Checkbox } from '../../checkbox/index.ts';
	import { uiText } from '../../text/uiText.svelte.ts';
	import type { DataTableModel } from '../createDataTable.svelte.ts';
	import type { ColumnControls } from './columnControls.svelte.ts';
	import { ColumnDrag } from './columnDrag.svelte.ts';
	import ColumnPicker from './ColumnPicker.svelte';
	import type { DataColumn } from '../dataTable.types.ts';
	import DataTableHeaderCell from './DataTableHeaderCell.svelte';
	import { finishGlides, glideColumns, isReordered, prefersReducedMotion } from '../body/motion.ts';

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
		columnsById: Map<string, DataColumn<TRow>>;
		controls: ColumnControls<TRow>;
	}

	let {
		table,
		selectable,
		withActions,
		selectedCount,
		rowCount,
		onselectall,
		foldAll,
		columnsById,
		controls
	}: Props = $props();

	let headerRow = $state<HTMLElement>();
	const drag = new ColumnDrag({
		headerRow: () => headerRow,
		movableIds: () => controls.movableIds,
		onplace: (id, place) => controls.place(id, place)
	});

	const headers = $derived(table.getHeaderGroups()[0]?.headers ?? []);
	// Left edge of each column when the columns last changed: a new order glides from there. A
	// resize or a hide shifts edges too, but does not reorder, so it does not animate.
	let lastLefts = new Map<string, number>();
	$effect(() => {
		let left = 0;
		const lefts = new Map(headers.map((h) => [h.column.id, (left += h.getSize()) - h.getSize()]));
		const before = lastLefts;
		lastLefts = lefts;
		const grid = headerRow?.parentElement;
		if (!grid || prefersReducedMotion() || !isReordered([...before.keys()], [...lefts.keys()]))
			return;
		glideColumns(grid, before, lefts);
	});

	const allSelected = $derived(rowCount > 0 && selectedCount === rowCount);
	const someSelected = $derived(selectedCount > 0);
</script>

<div
	bind:this={headerRow}
	onpointerdowncapture={() => headerRow?.parentElement && finishGlides(headerRow.parentElement)}
	role="row"
	aria-rowindex={1}
	class="sticky top-0 z-10 grid border-b border-separator/50 bg-surface-secondary text-xs font-medium text-muted backdrop-blur"
	style:grid-template-columns="var(--dt-columns)"
	style:width="var(--dt-width)"
>
	{#if selectable}
		<div
			role="columnheader"
			class="sticky left-0 z-20 flex items-center justify-center bg-surface-secondary"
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
		{@const column = columnsById.get(header.column.id)}
		{#if column}
			<DataTableHeaderCell
				{header}
				{column}
				{controls}
				{drag}
				{selectable}
				foldAll={headerIndex === 0 ? foldAll : undefined}
			/>
		{/if}
	{/each}
	{#if drag.lineX !== undefined}
		<div
			aria-hidden="true"
			data-column-drop-line="true"
			class="pointer-events-none absolute inset-y-0 z-30 w-0.5 -translate-x-1/2 bg-accent"
			style:left="{drag.lineX}px"
		></div>
	{/if}

	{#if withActions}
		<div role="columnheader" class="flex items-center justify-center">
			<ColumnPicker {table} onreset={() => controls.resetLayout()} />
		</div>
	{/if}
</div>
