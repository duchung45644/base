<script lang="ts" generics="TRow extends RowData">
	import type { RowData } from '@tanstack/svelte-table';
	import { createVirtualizer } from '@tanstack/svelte-virtual';
	import { tick } from 'svelte';
	import { get } from 'svelte/store';
	import { uiText } from '../text/uiText.svelte.ts';
	import BulkBar from './BulkBar.svelte';
	import { createDataTable } from './createDataTable.svelte.ts';
	import type { DataTableProps, RowMove } from './dataTable.types.ts';
	import DataTableBody from './DataTableBody.svelte';
	import DataTableHeader from './DataTableHeader.svelte';
	import { collectTree, flattenRows, type FlatItem, type RowGroup } from './flattenRows.ts';
	import { GridFocus } from './gridFocus.svelte.ts';
	import { resolveKeyboardMove } from './dropTarget.ts';
	import { dispatchGridKey, selectGroup } from './gridKeyDispatch.ts';
	import { LiveAnnouncer } from './liveAnnouncer.svelte.ts';
	import { InlineAdd } from './inlineAdd.svelte.ts';
	import { InlineCreate } from './inlineCreate.svelte.ts';
	import { INPUT_ITEM_ID, withCreateItems } from './inlineItems.ts';
	import { RowDrag } from './rowDrag.svelte.ts';
	import { RowExpansion } from './rowExpansion.svelte.ts';
	import {
		buildGridTemplate,
		ROW_HEIGHT_PX,
		SELECTION_COLUMN_PX,
		ACTIONS_COLUMN_PX
	} from './layout.ts';

	type Props = DataTableProps<TRow>;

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
		class: className = '',
		groupBy,
		groupOrder,
		showEmptyGroups = false,
		groupTotals,
		collapsedGroupKeys = $bindable([]),
		getChildren,
		hasChildren,
		loadChildren,
		expandedIds = $bindable([]),
		onmove,
		oncreate
	}: Props = $props();

	// TanStack sorts every known row as one flat list; flattenRows puts children back under
	// their parents. Selecting a parent does not select its children (as in the old app).
	const tree = $derived(collectTree(rows, getRowId, getChildren));
	const table = createDataTable<TRow>({
		rows: () => tree.all,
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

	const expansion = new RowExpansion<TRow>({
		getRowId: (row) => getRowId(row),
		expandedIds: () => expandedIds,
		setExpandedIds: (next) => (expandedIds = next),
		collapsedGroupKeys: () => collapsedGroupKeys,
		setCollapsedGroupKeys: (next) => (collapsedGroupKeys = next),
		getChildren: () => getChildren,
		loadChildren: () => loadChildren
	});

	const columnsById = $derived(new Map(columns.map((column) => [column.id, column])));
	const sortedRows = $derived(table.getRowModel().rows);
	const modelRowsById = $derived(new Map(sortedRows.map((row) => [row.id, row])));
	const treeMode = $derived(getChildren !== undefined);
	const grouped = $derived(groupBy !== undefined);
	const resolveGroup = $derived.by(() => {
		if (groupBy === undefined || typeof groupBy === 'function') return groupBy;
		const column = columnsById.get(groupBy);
		return (row: TRow): RowGroup => {
			const label = String(column?.value?.(row) ?? '');
			return { key: label, label };
		};
	});
	const announcer = new LiveAnnouncer();
	const create = new InlineCreate(
		() => oncreate,
		() => announcer.say(uiText.current.rowAdded)
	);
	const rowItems: FlatItem<TRow>[] = $derived(
		flattenRows({
			sorted: sortedRows.map((row) => row.original),
			getRowId,
			parentOf: tree.parentOf,
			hasChildren: (row) =>
				treeMode && (hasChildren?.(row) ?? (getChildren?.(row)?.length ?? 0) > 0),
			expandedIds: new Set(expandedIds),
			loadingIds: new Set(expansion.loadingIds),
			groupBy: resolveGroup,
			groupOrder,
			showEmptyGroups,
			groupTotals,
			collapsedGroupKeys: new Set(collapsedGroupKeys),
			noneLabel: uiText.current.none
		})
	);
	const items = $derived(withCreateItems(rowItems, oncreate !== undefined, create.place));
	const draggable = $derived(onmove !== undefined && sorting.length === 0);
	let bodyElement = $state<HTMLElement>();
	const drag = new RowDrag<TRow>({
		items: () => items,
		body: () => bodyElement,
		scroller: () => scrollElement,
		nest: () => treeMode,
		selectedIds: () => selectedIds,
		parentOf: () => tree.parentOf,
		onmove: emitMove
	});
	const inlineAdd = new InlineAdd<TRow>({
		create,
		expansion,
		items: () => items,
		getRowId: (row) => getRowId(row),
		enabled: () => oncreate !== undefined,
		treeMode: () => treeMode,
		rowActions: () => rowActions
	});
	const actions = $derived(inlineAdd.actions);
	const groupKeys = $derived(items.flatMap((item) => (item.kind === 'group' ? [item.key] : [])));
	const foldAll = $derived(
		treeMode || grouped ? expansion.foldAll(tree.all, groupKeys) : undefined
	);
	const selectedSet = $derived(new Set(selectedIds));
	// Select-all covers the rows on screen, the same as a Shift range: never rows hidden
	// inside a closed parent or group.
	const visibleRowIds = $derived(items.flatMap((item) => (item.kind === 'row' ? [item.id] : [])));
	const visibleSelected = $derived(visibleRowIds.filter((id) => selectedSet.has(id)).length);
	const failedSet = $derived(new Set(expansion.failedIds));
	const withActions = $derived(actions.length > 0);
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
	const focus = new GridFocus<TRow>(
		() => items,
		() => tree.parentOf
	);
	const activeIndex = $derived(focus.activeIndex);

	// The virtual adapter is a Svelte store and does not follow getters: push changes in.
	// Before the DOM update (pre): with a plain effect the rows would first be drawn with the
	// previous item keys over the new items, and a keyed block would swap its content (an
	// input row turned into a data row, losing focus) before the keys caught up.
	const virtualizer = createVirtualizer<HTMLDivElement, HTMLDivElement>({
		count: 0,
		getScrollElement: () => scrollElement ?? null,
		estimateSize: () => ROW_HEIGHT_PX,
		overscan: 8
	});
	$effect.pre(() => {
		get(virtualizer).setOptions({
			count: items.length,
			getScrollElement: () => scrollElement ?? null,
			estimateSize: () => ROW_HEIGHT_PX,
			getItemKey: (index) => items[index]?.id ?? index,
			overscan: 8
		});
	});

	$effect(() => focus.follow());

	function rowDomId(index: number): string | undefined {
		const item = items[index];
		return item ? `${domPrefix}-${item.id}` : undefined;
	}

	function moveTo(index: number, anchor: boolean): void {
		focus.set(index, anchor);
		get(virtualizer).scrollToIndex(index, { align: 'auto' });
	}

	function handleKeydown(event: KeyboardEvent): void {
		dispatchGridKey(event, {
			items,
			activeIndex,
			anchorIndex: focus.anchorIndex,
			treeMode,
			grouped,
			selectable,
			selectedIds,
			visibleRowIds,
			setSelectedIds: (ids) => (selectedIds = ids),
			moveTo,
			toggleRowSelected: (id) => modelRowsById.get(id)?.toggleSelected(),
			openRow: (id) => {
				const row = modelRowsById.get(id);
				if (row) onopen?.(row.original);
			},
			expandRow: (row) => expansion.expand(row),
			collapseRow: (id) => expansion.collapse(id),
			toggleGroup: (key) => expansion.toggleGroup(key),
			moveRow: draggable ? moveRowByKey : undefined,
			openAdd: oncreate ? openInGroup : undefined,
			focusInput: () =>
				document.getElementById(`${domPrefix}-${INPUT_ITEM_ID}`)?.querySelector('input')?.focus()
		});
	}

	function moveRowByKey(index: number, direction: 'up' | 'down'): void {
		const target = resolveKeyboardMove(items, index, direction);
		const id = items[index]?.id;
		if (target && id !== undefined) emitMove({ ids: [id], target });
	}

	function emitMove(move: RowMove): void {
		onmove?.(move);
		announcer.say(uiText.current.rowMoved);
	}

	const openInGroup = inlineAdd.openInGroup;

	// Wherever the input opens (or moves after a save), it is brought into view once the
	// virtualizer has counted it.
	$effect(() => {
		if (!create.place) return;
		void tick().then(() => {
			const index = items.findIndex((item) => item.id === INPUT_ITEM_ID);
			if (index >= 0) get(virtualizer).scrollToIndex(index, { align: 'auto' });
		});
	});

	function closeInput(): void {
		create.close();
		scrollElement?.focus();
	}

	const selectRows = (rowIds: string[], selected: boolean) =>
		selectGroup({ selectedIds, setSelectedIds: (ids) => (selectedIds = ids) }, rowIds, selected);
</script>

<div
	class="relative flex min-h-0 flex-col {className}"
	style:--dt-columns={gridTemplate}
	style:--dt-width="max({gridWidth}px, 100%)"
>
	<!-- grid and treegrid are both interactive; Svelte only cannot tell from a dynamic role. -->
	<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
	<div
		bind:this={scrollElement}
		role={treeMode || grouped ? 'treegrid' : 'grid'}
		aria-label={label}
		aria-rowcount={items.length + 1}
		aria-multiselectable={selectable || undefined}
		aria-activedescendant={rowDomId(activeIndex)}
		tabindex="0"
		class="relative min-h-0 flex-1 overflow-auto rounded-lg border border-border focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
		onkeydown={handleKeydown}
	>
		<DataTableHeader
			{table}
			{selectable}
			{withActions}
			selectedCount={visibleSelected}
			rowCount={visibleRowIds.length}
			onselectall={(selected) => selectRows(visibleRowIds, selected)}
			{foldAll}
		/>

		{#if items.length === 0}
			<div class="flex min-h-32 items-center justify-center p-6 text-sm text-muted-foreground">
				{#if empty}{@render empty()}{:else}{uiText.current.noRows}{/if}
			</div>
		{:else}
			<DataTableBody
				{items}
				virtualItems={$virtualizer.getVirtualItems()}
				totalSize={$virtualizer.getTotalSize()}
				{domPrefix}
				{activeIndex}
				{modelRowsById}
				{columnsById}
				{selectable}
				rowActions={actions}
				{treeMode}
				{grouped}
				{selectedSet}
				{failedSet}
				onactivate={(index) => focus.set(index, true)}
				onopen={(row) => onopen?.(row)}
				ontogglerow={(row) => expansion.toggle(row)}
				ontogglegroup={(key) => expansion.toggleGroup(key)}
				onselectgroup={selectRows}
				bind:element={bodyElement}
				drag={draggable ? drag : undefined}
				create={oncreate ? create : undefined}
				onaddgap={(gap) => create.openAtGap(items, gap)}
				onadd={openInGroup}
				oncloseinput={closeInput}
			/>
		{/if}
	</div>

	{#if selectable && selectedIds.length > 0}
		<div class="pointer-events-none absolute inset-x-0 bottom-4 flex justify-center">
			<div class="pointer-events-auto">
				<BulkBar {selectedIds} actions={bulkActions} onclear={() => (selectedIds = [])} />
			</div>
		</div>
	{/if}
	<div role="status" aria-live="polite" class="sr-only">{announcer.message}</div>
</div>
