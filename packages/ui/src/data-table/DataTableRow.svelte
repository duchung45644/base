<script lang="ts" generics="TRow extends RowData">
	import type { Row, RowData } from '@tanstack/svelte-table';
	import Ellipsis from '@lucide/svelte/icons/ellipsis';
	import { buttonVariants } from '../button/index.ts';
	import { Checkbox } from '../checkbox/index.ts';
	import * as DropdownMenu from '../dropdown-menu/index.ts';
	import { uiText } from '../text/uiText.svelte.ts';
	import type { dataTableFeatures } from './createDataTable.svelte.ts';
	import type { DataColumn, RowAction } from './dataTable.types.ts';
	import { buildPinnedStyle, ROW_HEIGHT_PX } from './layout.ts';

	interface Props {
		row: Row<typeof dataTableFeatures, TRow>;
		columnsById: Map<string, DataColumn<TRow>>;
		domId: string;
		selectable: boolean;
		actions: RowAction<TRow>[];
		active: boolean;
		top: number;
		onactivate: () => void;
		onopen: () => void;
	}

	let { row, columnsById, domId, selectable, actions, active, top, onactivate, onopen }: Props =
		$props();

	const selected = $derived(row.getIsSelected());
	const alignClass = { start: 'justify-start', center: 'justify-center', end: 'justify-end' };
</script>

<!-- Row click opens; the checkbox and the ⋮ menu stop it so they only do their own job.
     Keys are handled once by the grid (aria-activedescendant points at this row), not per row. -->
<!-- svelte-ignore a11y_click_events_have_key_events -->
<div
	id={domId}
	role="row"
	tabindex={-1}
	aria-selected={selectable ? selected : undefined}
	class="absolute left-0 grid cursor-pointer border-b border-border text-sm hover:bg-muted/50 data-[active=true]:bg-accent data-[selected=true]:bg-primary/5"
	data-active={active}
	data-selected={selected}
	style:grid-template-columns="var(--dt-columns)"
	style:width="var(--dt-width)"
	style:height="{ROW_HEIGHT_PX}px"
	style:transform="translateY({top}px)"
	onpointerdown={onactivate}
	onclick={onopen}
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

	{#each row.getVisibleCells() as cell (cell.id)}
		{@const column = columnsById.get(cell.column.id)}
		<div
			role="gridcell"
			class="flex min-w-0 items-center px-3 {alignClass[column?.align ?? 'start']}"
			style={buildPinnedStyle(
				cell.column.getIsPinned() ? cell.column.getStart('start') : false,
				selectable
			)}
		>
			{#if column?.cell}
				{@render column.cell(row.original)}
			{:else}
				<span class="truncate">{column?.value?.(row.original) ?? ''}</span>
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
