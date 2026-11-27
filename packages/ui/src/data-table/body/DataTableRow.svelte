<script lang="ts" generics="TRow extends RowData">
	import type { Row, RowData } from '@tanstack/svelte-table';
	import ArrowUpRight from '@lucide/svelte/icons/arrow-up-right';
	import ChevronRight from '@lucide/svelte/icons/chevron-right';
	import Ellipsis from '@lucide/svelte/icons/ellipsis';
	import GripVertical from '@lucide/svelte/icons/grip-vertical';
	import { buttonVariants } from '../../button/index.ts';
	import CellEditor from '../editing/CellEditor.svelte';
	import { formatEditValue, type CellEditing } from '../editing/cellEditing.svelte.ts';
	import { Checkbox } from '../../checkbox/index.ts';
	import * as DropdownMenu from '../../dropdown-menu/index.ts';
	import { uiText } from '../../text/uiText.svelte.ts';
	import type { DataTableFeatures } from '../createDataTable.svelte.ts';
	import type { DataColumn, RowAction } from '../dataTable.types.ts';
	import { buildPinnedStyle, INDENT_PX, ROW_HEIGHT_PX } from './layout.ts';
	import type { TreeRowPlace } from '../tree/treeRowPlace.ts';

	interface Props {
		row: Row<DataTableFeatures, TRow>;
		columnsById: Map<string, DataColumn<TRow>>;
		domId: string;
		selectable: boolean;
		actions: RowAction<TRow>[];
		active: boolean;
		/** aria-rowindex: 1-based, the header row is 1; rows are virtualised. */
		rowIndex: number;
		top: number;
		/** A press on the row; `columnId` when it was on a cell that can be edited. */
		onactivate: (columnId: string | undefined) => void;
		onopen: () => void;
		/** Shows the "open" (↗) button on hover and on the active row. */
		openable?: boolean;
		editing: CellEditing<TRow>;
		/** The focused cell's column when this row is active; undefined = the whole row. */
		activeColumnId?: string;
		oneditstart: (columnId: string) => void;
		oncommit: (columnId: string, value: unknown, move: 1 | -1 | 0 | undefined) => void;
		oncanceledit: () => void;
		/** Shown only as the ancestor of a row that matches the filters (dimmed). */
		filterContext?: boolean;
		/** Set when the table shows a tree or groups; then the row carries treegrid attributes. */
		tree?: TreeRowPlace;
		ontoggle?: () => void;
		/** Set when rows can be dragged: the handle shown on hover starts a drag. */
		ondragstart?: (event: PointerEvent) => void;
		/** This row moves with the current drag. */
		dragging?: boolean;
		/** The current drag would make the dragged rows this row's children. */
		dropInto?: boolean;
	}

	let {
		row,
		columnsById,
		domId,
		selectable,
		actions,
		active,
		rowIndex,
		top,
		onactivate,
		onopen,
		openable = false,
		tree,
		ontoggle,
		ondragstart,
		dragging = false,
		dropInto = false,
		editing,
		activeColumnId,
		oneditstart,
		oncommit,
		oncanceledit,
		filterContext = false
	}: Props = $props();

	/** The cell under the pointer when it is one that can be edited (a click then focuses it
	 *  instead of opening the row). */
	function editableColumnAt(event: Event): string | undefined {
		const cell = (event.target as Element | null)?.closest<HTMLElement>('[data-column-id]');
		const id = cell?.dataset.columnId;
		return id !== undefined && editing.isEditable(row.original, id) ? id : undefined;
	}

	const selected = $derived(row.getIsSelected());
	const alignClass = { start: 'justify-start', center: 'justify-center', end: 'justify-end' };
</script>

{#snippet dragHandle()}
	{#if ondragstart}
		<!-- touch-none: on a phone the press drags the row instead of scrolling the page. -->
		<button
			type="button"
			tabindex={-1}
			aria-label={uiText.current.dragHandle}
			data-drag-handle="true"
			class="absolute top-0 left-0 flex h-full w-3.5 cursor-grab touch-none items-center justify-center text-muted-foreground opacity-0 group-hover:opacity-100 active:cursor-grabbing"
			onpointerdown={ondragstart}
			onclick={(event: MouseEvent) => event.stopPropagation()}
		>
			<GripVertical class="size-3.5" />
		</button>
	{/if}
{/snippet}

<!-- Row click opens; the checkbox and the ⋮ menu stop it so they only do their own job.
     Keys are handled once by the grid (aria-activedescendant points at this row), not per row. -->
<!-- svelte-ignore a11y_click_events_have_key_events -->
<div
	id={domId}
	role="row"
	tabindex={-1}
	aria-selected={selectable ? selected : undefined}
	aria-rowindex={rowIndex}
	aria-level={tree?.level}
	aria-expanded={tree?.expandable ? tree.expanded : undefined}
	aria-setsize={tree?.siblingCount}
	aria-posinset={tree?.position}
	class="group absolute left-0 grid cursor-pointer border-b border-border text-sm hover:bg-muted/50 data-[active=true]:bg-accent data-[dragging=true]:opacity-50 data-[drop-into=true]:bg-primary/10 data-[drop-into=true]:ring-2 data-[drop-into=true]:ring-primary data-[drop-into=true]:ring-inset data-[filter-context=true]:text-muted-foreground data-[selected=true]:bg-primary/5"
	data-active={active}
	data-selected={selected}
	data-dragging={dragging}
	data-drop-into={dropInto}
	data-filter-context={filterContext}
	style:grid-template-columns="var(--dt-columns)"
	style:width="var(--dt-width)"
	style:height="{ROW_HEIGHT_PX}px"
	style:transform="translateY({top}px)"
	onpointerdown={(event) => onactivate(editableColumnAt(event))}
	onclick={(event) => {
		if (editableColumnAt(event) === undefined) onopen();
	}}
>
	{#if selectable}
		<div role="gridcell" class="sticky left-0 z-1 flex items-center justify-center bg-inherit">
			<!-- TanStack's handler reads event.target.checked and Shift (for ranges). This checkbox
			     is a <button>, which has no `checked`, so the handler gets the value it will take. -->
			<Checkbox
				aria-label={uiText.current.selectRow}
				checked={selected}
				tabindex={-1}
				onclick={(event: MouseEvent) => {
					event.stopPropagation();
					row.getToggleSelectedHandler()({
						shiftKey: event.shiftKey,
						nativeEvent: event,
						target: { checked: !selected }
					});
				}}
			/>
		</div>
	{/if}

	{#each row.getVisibleCells() as cell, cellIndex (cell.id)}
		{@const column = columnsById.get(cell.column.id)}
		{@const columnId = cell.column.id}
		{@const pending = editing.pendingValue(row.id, columnId)}
		{@const failure = editing.failure(row.id, columnId)}
		<div
			role="gridcell"
			id="{domId}--{columnId}"
			data-column-id={columnId}
			data-active-cell={activeColumnId === columnId}
			aria-busy={pending ? true : undefined}
			aria-invalid={failure ? true : undefined}
			title={failure}
			class="flex min-w-0 items-center px-3 aria-invalid:ring-2 aria-invalid:ring-destructive aria-invalid:ring-inset data-[active-cell=true]:ring-2 data-[active-cell=true]:ring-ring data-[active-cell=true]:ring-inset {alignClass[
				column?.align ?? 'start'
			]} {cellIndex === 0 ? 'relative' : ''}"
			style={buildPinnedStyle(
				cell.column.getIsPinned() ? cell.column.getStart('start') : false,
				selectable
			)}
			tabindex={-1}
			ondblclick={() => oneditstart(columnId)}
		>
			{#if cellIndex === 0}{@render dragHandle()}{/if}
			{#if tree?.indent && cellIndex === 0}
				<span class="flex shrink-0 items-center" style:padding-left="{tree.depth * INDENT_PX}px">
					{#if tree.expandable}
						<button
							type="button"
							tabindex={-1}
							class="mr-1 flex size-5 items-center justify-center rounded text-muted-foreground hover:bg-muted data-[failed=true]:text-destructive"
							aria-label={tree.failed
								? uiText.current.loadFailed
								: tree.expanded
									? uiText.current.collapse
									: uiText.current.expand}
							title={tree.failed ? uiText.current.loadFailed : undefined}
							data-failed={tree.failed}
							onclick={(event: MouseEvent) => {
								event.stopPropagation();
								ontoggle?.();
							}}
						>
							<ChevronRight
								class="size-4 transition-transform {tree.expanded ? 'rotate-90' : ''}"
							/>
						</button>
					{:else}
						<span class="mr-1 size-5"></span>
					{/if}
				</span>
			{/if}
			{#if column?.editor && editing.isEditing(row.id, columnId)}
				<CellEditor
					kind={column.editor}
					row={row.original}
					{columnId}
					label={column.header}
					initial={(column.editValue ?? column.value)?.(row.original)}
					oncommit={(value, move) => oncommit(columnId, value, move)}
					oncancel={oncanceledit}
				/>
			{:else if pending}
				<span class="truncate opacity-60">{formatEditValue(column, pending.value)}</span>
			{:else if column?.cell}
				{@render column.cell(row.original)}
			{:else}
				<span class="truncate">{column?.value?.(row.original) ?? ''}</span>
			{/if}
			{#if cellIndex === 0 && openable}
				<!-- Keys reach the grid, where Enter opens; the button serves the pointer. -->
				<button
					type="button"
					tabindex={-1}
					aria-label={uiText.current.open}
					data-open-row="true"
					class="{buttonVariants({
						variant: 'outline',
						size: 'icon-xs'
					})} absolute top-1/2 right-1 -translate-y-1/2 opacity-0 group-hover:opacity-100 group-data-[active=true]:opacity-100"
					onclick={(event: MouseEvent) => {
						event.stopPropagation();
						onopen();
					}}
				>
					<ArrowUpRight />
				</button>
			{/if}
		</div>
	{/each}

	{#if actions.length > 0}
		<div role="gridcell" class="flex items-center justify-center">
			<DropdownMenu.Root>
				<DropdownMenu.Trigger
					class={buttonVariants({ variant: 'ghost', size: 'icon-sm' })}
					aria-label={uiText.current.rowActions}
					tabindex={-1}
					onclick={(event: MouseEvent) => event.stopPropagation()}
				>
					<Ellipsis />
				</DropdownMenu.Trigger>
				<DropdownMenu.Content align="end">
					{#each actions as action (action.label)}
						<DropdownMenu.Item
							variant={action.tone === 'danger' ? 'destructive' : 'default'}
							disabled={action.disabled?.(row.original) ?? false}
							onSelect={() => action.run(row.original)}
						>
							{#if action.icon}<action.icon />{/if}
							{action.label}
						</DropdownMenu.Item>
					{/each}
				</DropdownMenu.Content>
			</DropdownMenu.Root>
		</div>
	{/if}
</div>
