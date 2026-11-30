<script lang="ts" generics="TRow extends RowData">
	import type { RowData } from '@tanstack/svelte-table';
	import { createVirtualizer } from '@tanstack/svelte-virtual';
	import { get } from 'svelte/store';
	import { uiText } from '../text/uiText.svelte.ts';
	import BulkBar from './BulkBar.svelte';
	import { CellEditing } from './editing/cellEditing.svelte.ts';
	import { EditFlow } from './editing/editFlow.svelte.ts';
	import { ColumnControls } from './header/columnControls.svelte.ts';
	import FilterBar from './filters/FilterBar.svelte';
	import { keepMatched, listContextIds } from './filters/filterContext.ts';
	import { createDataTable } from './createDataTable.svelte.ts';
	import type { DataTableProps, RowMove } from './dataTable.types.ts';
	import type { DataTableInputs } from './createDataTable.svelte.ts';
	import DataTableBody from './body/DataTableBody.svelte';
	import DataTableHeader from './header/DataTableHeader.svelte';
	import { collectTree, flattenRows, type FlatItem } from './body/flattenRows.ts';
	import { resolveGroupBy } from './tree/resolveGroupBy.ts';
	import { GridFocus } from './keyboard/gridFocus.svelte.ts';
	import { selectGroup } from './keyboard/gridKeyDispatch.ts';
	import { GridKeys } from './keyboard/gridKeys.svelte.ts';
	import { LiveAnnouncer } from './keyboard/liveAnnouncer.svelte.ts';
	import { InlineAdd } from './inline-add/inlineAdd.svelte.ts';
	import { InlineCreate } from './inline-add/inlineCreate.svelte.ts';
	import { withCreateItems } from './inline-add/inlineItems.ts';
	import { PAGE_SIZE_OPTIONS, buildPageWindow, slicePage } from './pagination/pagination.ts';
	import DataTablePagination from './pagination/DataTablePagination.svelte';
	import DataTableSkeleton from './body/DataTableSkeleton.svelte';
	import { RowDrag } from './drag/rowDrag.svelte.ts';
	import { RowExpansion } from './tree/rowExpansion.svelte.ts';
	import { buildGridTemplate, buildGridWidth, ROW_HEIGHT_PX } from './body/layout.ts';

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
		oncreate,
		pagination = $bindable(),
		manualPagination = false,
		rowCount,
		pageSizes = PAGE_SIZE_OPTIONS,
		loading = false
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
		setSorting: (next) => ((sorting = next), resetPage()),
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
		setColumnFilters: (next) => ((columnFilters = next), resetPage()),
		manualFiltering: () => manualFiltering,
		parentOf: () => tree.parentOf
	};
	const table = createDataTable<TRow>(tableState);
	// In the same update as the sort or filter change: no request ever goes out for a stale page.
	function resetPage(): void {
		if (pagination && pagination.pageIndex !== 0) pagination = { ...pagination, pageIndex: 0 };
	}
	// A shrunk total can leave the page past the end: follow the last real page (TanStack's
	// autoResetPageIndex), so the caller's query asks for what is shown.
	$effect(() => {
		if (pagination && !loading && pageWindow.pageIndex !== pagination.pageIndex)
			pagination = { ...pagination, pageIndex: pageWindow.pageIndex };
	});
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
	const page = $derived(
		slicePage(
			sortedRows.map((row) => row.original),
			getRowId,
			tree.parentOf,
			manualPagination ? undefined : pagination
		)
	);
	const pageWindow = $derived(
		buildPageWindow(pagination, manualPagination ? (rowCount ?? rows.length) : page.total)
	);

	const rowItems: FlatItem<TRow>[] = $derived(
		flattenRows({
			sorted: page.rows,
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
		rowActions: () => rowActions,
		scrollToIndex: (index) => get(virtualizer).scrollToIndex(index, { align: 'auto' }),
		focusGrid: () => scrollElement?.focus()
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

	const edit = new EditFlow<TRow>({
		items: () => items,
		editing,
		focus,
		columnIds: () => cellColumnIds,
		scrollToIndex: (index) => get(virtualizer).scrollToIndex(index, { align: 'auto' }),
		focusGrid: () => scrollElement?.focus()
	});

	function rowDomId(index: number): string | undefined {
		const item = items[index];
		if (!item) return undefined;
		const cell = item.kind === 'row' && cellColumnIds.includes(focus.activeColumnId ?? '');
		return `${domPrefix}-${item.id}${cell ? `--${focus.activeColumnId}` : ''}`;
	}

	const keys = new GridKeys<TRow>({
		items: () => items,
		focus,
		expansion,
		edit,
		treeMode: () => treeMode,
		grouped: () => grouped,
		selectable: () => selectable,
		selectedIds: () => selectedIds,
		setSelectedIds: (ids) => (selectedIds = ids),
		matchIds: () => matchIds,
		columnIds: () => cellColumnIds,
		modelRowsById: () => modelRowsById,
		onopen: () => onopen,
		onmove: () => (draggable ? emitMove : undefined),
		openAdd: () => (oncreate ? openInGroup : undefined),
		scrollToIndex: (index) => get(virtualizer).scrollToIndex(index, { align: 'auto' }),
		domPrefix
	});

	function emitMove(move: RowMove): void {
		onmove?.(move);
		announcer.say(uiText.current.rowMoved);
	}

	const openInGroup = inlineAdd.openInGroup;

	$effect(() => inlineAdd.revealInput());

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
		aria-rowcount={Math.max(pageWindow.total, pageWindow.offset + items.length) + 1}
		aria-multiselectable={selectable || undefined}
		aria-activedescendant={rowDomId(activeIndex)}
		aria-busy={loading || undefined}
		tabindex="0"
		class="relative min-h-0 flex-1 overflow-auto rounded-3xl bg-surface-secondary px-1 pb-1 focus-visible:ring-2 focus-visible:ring-focus focus-visible:outline-none"
		onkeydown={keys.handle}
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

		{#if loading && items.length === 0}
			<DataTableSkeleton columnCount={sizes.length + Number(selectable) + Number(withActions)} />
		{:else if controls.filtersActive && matchIds.length === 0}
			<FilterBar noMatches onclear={() => controls.clearFilters()} />
		{:else if items.length === 0}
			<div class="flex min-h-32 items-center justify-center p-6 text-sm text-muted">
				{#if empty}{@render empty()}{:else}{uiText.current.noRows}{/if}
			</div>
		{:else}
			<DataTableBody
				{items}
				busy={loading}
				virtualItems={$virtualizer.getVirtualItems()}
				totalSize={$virtualizer.getTotalSize()}
				rowOffset={pageWindow.offset}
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
				oneditstart={edit.start}
				oncommit={edit.commit}
				oncanceledit={edit.cancel}
				{contextIds}
				onopen={(row) => onopen?.(row)}
				ontogglerow={(row) => expansion.toggle(row)}
				ontogglegroup={(key) => expansion.toggleGroup(key)}
				onselectgroup={selectRows}
				bind:element={bodyElement}
				drag={draggable ? drag : undefined}
				create={oncreate ? create : undefined}
				onaddgap={(gap) => create.openAtGap(items, gap)}
				openable={onopen !== undefined}
				onselectrows={selectable ? (ids) => (selectedIds = ids) : undefined}
				onadd={openInGroup}
				oncloseinput={inlineAdd.closeInput}
			/>
		{/if}
	</div>

	{#if pagination}
		<DataTablePagination
			{pagination}
			total={pageWindow.total}
			{pageSizes}
			onchange={(next) => {
				pagination = next;
				scrollElement?.scrollTo({ top: 0 });
			}}
		/>
	{/if}
	{#if selectable && selectedIds.length > 0}
		<BulkBar {selectedIds} actions={bulkActions} onclear={() => (selectedIds = [])} />
	{/if}
	<div role="status" aria-live="polite" class="sr-only">{announcer.message}</div>
</div>
