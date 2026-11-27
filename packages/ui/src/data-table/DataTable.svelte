<script lang="ts" generics="TRow extends RowData">
	import type { RowData } from '@tanstack/svelte-table';
	import { createVirtualizer } from '@tanstack/svelte-virtual';
	import { tick } from 'svelte';
	import { get } from 'svelte/store';
	import { uiText } from '../text/uiText.svelte.ts';
	import BulkBar from './BulkBar.svelte';
	import { CellEditing } from './cellEditing.svelte.ts';
	import { ColumnControls } from './columnControls.svelte.ts';
	import FilterBar from './FilterBar.svelte';
	import { keepMatched, listContextIds } from './filterContext.ts';
	import { createDataTable } from './createDataTable.svelte.ts';
	import type { DataTableProps, RowMove } from './dataTable.types.ts';
	import type { DataTableInputs } from './createDataTable.svelte.ts';
	import DataTableBody from './DataTableBody.svelte';
	import DataTableHeader from './DataTableHeader.svelte';
	import { collectTree, flattenRows, type FlatItem } from './flattenRows.ts';
	import { resolveGroupBy } from './resolveGroupBy.ts';
	import { GridFocus } from './gridFocus.svelte.ts';
	import { resolveKeyboardMove } from './dropTarget.ts';
	import { dispatchGridKey, selectGroup } from './gridKeyDispatch.ts';
	import { LiveAnnouncer } from './liveAnnouncer.svelte.ts';
	import { InlineAdd } from './inlineAdd.svelte.ts';
	import { InlineCreate } from './inlineCreate.svelte.ts';
	import { INPUT_ITEM_ID, withCreateItems } from './inlineItems.ts';
	import { RowDrag } from './rowDrag.svelte.ts';
	import { RowExpansion } from './rowExpansion.svelte.ts';
	import { buildGridTemplate, buildGridWidth, ROW_HEIGHT_PX } from './layout.ts';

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
		pinnedColumnIds = $bindable([]),
		columnOrder = $bindable([]),
		columnFilters = $bindable([]),
		manualFiltering = false,
		facets,
		onedit,
		canEdit,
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
	const tableState: DataTableInputs<TRow> = {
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
		setHiddenColumnIds: (next) => (hiddenColumnIds = next),
		setPinnedColumnIds: (next) => (pinnedColumnIds = next),
		columnOrder: () => columnOrder,
		setColumnOrder: (next) => (columnOrder = next),
		columnFilters: () => columnFilters,
		setColumnFilters: (next) => (columnFilters = next),
		manualFiltering: () => manualFiltering,
		parentOf: () => tree.parentOf
	};
	const table = createDataTable<TRow>(tableState);
	const controls = new ColumnControls<TRow>(table, tableState, () => facets);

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
	const contextIds = $derived(listContextIds(sortedRows));
	const modelRowsById = $derived(new Map(sortedRows.map((row) => [row.id, row])));
	const treeMode = $derived(getChildren !== undefined);
	const grouped = $derived(groupBy !== undefined);
	const resolveGroup = $derived(resolveGroupBy(groupBy, columnsById));
	const announcer = new LiveAnnouncer();
	const editing = new CellEditing<TRow>({
		getRowId: (row) => getRowId(row),
		columnsById: () => columnsById,
		onedit: () => onedit,
		canEdit: () => canEdit,
		announce: (message) => announcer.say(message)
	});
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
			contextIds,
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
	// Select-all covers rows on screen (as a Shift range): never rows in a closed parent or group,
	// nor dimmed context ancestors, which are viewable but are not filter results.
	const visibleRowIds = $derived(items.flatMap((item) => (item.kind === 'row' ? [item.id] : [])));
	const matchIds = $derived(visibleRowIds.filter((id) => !contextIds.has(id)));
	const visibleSelected = $derived(matchIds.filter((id) => selectedSet.has(id)).length);
	// Rows a filter hides leave the selection (Linear, Airtable): bulk actions only touch results.
	$effect(() => {
		if (controls.filtersActive) selectedIds = keepMatched(selectedIds, modelRowsById, contextIds);
	});
	const failedSet = $derived(new Set(expansion.failedIds));
	const withActions = $derived(actions.length > 0);
	const visibleColumns = $derived(table.getVisibleLeafColumns());
	const sizes = $derived(visibleColumns.map((column) => column.getSize()));
	const cellColumnIds = $derived(visibleColumns.map((column) => column.id));
	const gridTemplate = $derived(buildGridTemplate(sizes, selectable, withActions));
	const gridWidth = $derived(buildGridWidth(sizes, selectable, withActions));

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
		if (!item) return undefined;
		const cell = item.kind === 'row' && cellColumnIds.includes(focus.activeColumnId ?? '');
		return `${domPrefix}-${item.id}${cell ? `--${focus.activeColumnId}` : ''}`;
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
			visibleRowIds: matchIds,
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
			columnIds: cellColumnIds,
			activeColumnId: focus.activeColumnId,
			setActiveColumn: (id) => (focus.activeColumnId = id),
			startEdit: (_id, columnId) => startEdit(activeIndex, columnId),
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

	function startEdit(index: number, columnId: string): boolean {
		const item = items[index];
		if (item?.kind !== 'row' || !editing.start(item.row, columnId)) return false;
		focus.click(index, columnId);
		return true;
	}

	/** Saves, then Tab / Shift+Tab opens the next editable cell; Enter keeps the cell focused. */
	function commitEdit(index: number, columnId: string, value: unknown, move?: 1 | -1 | 0): void {
		const item = items[index];
		if (item?.kind !== 'row') return;
		void editing.commit(item.row, columnId, value);
		if (move === undefined) return;
		const next =
			move === 0 ? undefined : editing.next(items, cellColumnIds, { index, columnId }, move);
		if (!next || !startEdit(next.index, next.columnId)) return scrollElement?.focus();
		get(virtualizer).scrollToIndex(next.index, { align: 'auto' });
	}

	const selectRows = (rowIds: string[], selected: boolean) =>
		selectGroup({ selectedIds, setSelectedIds: (ids) => (selectedIds = ids) }, rowIds, selected);
</script>

<div
	class="relative flex min-h-0 flex-col {className}"
	style:--dt-columns={gridTemplate}
	style:--dt-width="max({gridWidth}px, 100%)"
>
	{#if controls.filtersActive}
		<FilterBar
			shown={matchIds.length}
			total={manualFiltering ? undefined : tree.all.length}
			onclear={() => controls.clearFilters()}
		/>
	{/if}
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
			rowCount={matchIds.length}
			onselectall={(selected) => selectRows(matchIds, selected)}
			{foldAll}
			{columnsById}
			{controls}
		/>

		{#if controls.filtersActive && matchIds.length === 0}
			<FilterBar noMatches onclear={() => controls.clearFilters()} />
		{:else if items.length === 0}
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
				onactivate={(index, columnId) => focus.click(index, columnId)}
				{editing}
				activeColumnId={focus.activeColumnId}
				oneditstart={startEdit}
				oncommit={commitEdit}
				oncanceledit={() => {
					editing.cancel();
					scrollElement?.focus();
				}}
				{contextIds}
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
		<BulkBar {selectedIds} actions={bulkActions} onclear={() => (selectedIds = [])} />
	{/if}
	<div role="status" aria-live="polite" class="sr-only">{announcer.message}</div>
</div>
