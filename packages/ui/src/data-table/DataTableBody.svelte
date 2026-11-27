<script lang="ts" generics="TRow extends RowData">
	import type { Row, RowData } from '@tanstack/svelte-table';
	import type { VirtualItem } from '@tanstack/svelte-virtual';
	import type { dataTableFeatures } from './createDataTable.svelte.ts';
	import type { DataColumn, RowAction } from './dataTable.types.ts';
	import DataTableGroupRow from './DataTableGroupRow.svelte';
	import DataTableLoadingRow from './DataTableLoadingRow.svelte';
	import DataTableRow from './DataTableRow.svelte';
	import type { FlatItem } from './flattenRows.ts';

	// The virtualised rows of DataTable: one component per kind of flat item.
	interface Props {
		items: FlatItem<TRow>[];
		virtualItems: VirtualItem[];
		totalSize: number;
		domPrefix: string;
		activeIndex: number;
		modelRowsById: Map<string, Row<typeof dataTableFeatures, TRow>>;
		columnsById: Map<string, DataColumn<TRow>>;
		selectable: boolean;
		rowActions: RowAction<TRow>[];
		treeMode: boolean;
		grouped: boolean;
		selectedSet: Set<string>;
		failedSet: Set<string>;
		onactivate: (index: number) => void;
		onopen: (row: TRow) => void;
		ontogglerow: (row: TRow) => void;
		ontogglegroup: (key: string) => void;
		onselectgroup: (rowIds: string[], selected: boolean) => void;
	}

	let {
		items,
		virtualItems,
		totalSize,
		domPrefix,
		activeIndex,
		modelRowsById,
		columnsById,
		selectable,
		rowActions,
		treeMode,
		grouped,
		selectedSet,
		failedSet,
		onactivate,
		onopen,
		ontogglerow,
		ontogglegroup,
		onselectgroup
	}: Props = $props();
</script>

<div role="rowgroup" class="relative" style:height="{totalSize}px">
	{#each virtualItems as virtualItem (virtualItem.key)}
		{@const item = items[virtualItem.index]}
		{@const domId = `${domPrefix}-${item?.id}`}
		{@const active = virtualItem.index === activeIndex}
		{@const rowIndex = virtualItem.index + 2}
		{#if item?.kind === 'group'}
			<DataTableGroupRow
				{domId}
				label={item.label}
				count={item.count}
				total={item.total}
				collapsed={item.collapsed}
				position={item.position}
				groupCount={item.siblingCount}
				{rowIndex}
				{selectable}
				selectedCount={item.rowIds.filter((id) => selectedSet.has(id)).length}
				rowCount={item.rowIds.length}
				{active}
				top={virtualItem.start}
				onactivate={() => onactivate(virtualItem.index)}
				ontoggle={() => ontogglegroup(item.key)}
				onselect={(selected) => onselectgroup(item.rowIds, selected)}
			/>
		{:else if item?.kind === 'loading'}
			<DataTableLoadingRow
				{domId}
				level={item.depth + (grouped ? 2 : 1)}
				{rowIndex}
				depth={item.depth}
				{selectable}
				top={virtualItem.start}
			/>
		{:else if item}
			{@const row = modelRowsById.get(item.id)}
			{#if row}
				<DataTableRow
					{row}
					{columnsById}
					{domId}
					{selectable}
					actions={rowActions}
					{active}
					{rowIndex}
					top={virtualItem.start}
					tree={treeMode || grouped
						? {
								level: item.depth + (grouped ? 2 : 1),
								indent: treeMode,
								depth: item.depth,
								expandable: item.expandable,
								expanded: item.expanded,
								failed: failedSet.has(item.id),
								position: item.position,
								siblingCount: item.siblingCount
							}
						: undefined}
					ontoggle={() => ontogglerow(item.row)}
					onactivate={() => onactivate(virtualItem.index)}
					onopen={() => onopen(row.original)}
				/>
			{/if}
		{/if}
	{/each}
</div>
