<script lang="ts" generics="TRow extends RowData">
	import type { Row, RowData } from '@tanstack/svelte-table';
	import type { VirtualItem } from '@tanstack/svelte-virtual';
	import type { DataTableFeatures } from '../createDataTable.svelte.ts';
	import type { CellEditing } from '../editing/cellEditing.svelte.ts';
	import DataTableAddRow from '../inline-add/DataTableAddRow.svelte';
	import type { DataColumn, RowAction } from '../dataTable.types.ts';
	import DataTableGroupRow from './DataTableGroupRow.svelte';
	import DataTableInputRow from '../inline-add/DataTableInputRow.svelte';
	import DataTableLoadingRow from './DataTableLoadingRow.svelte';
	import DataTableRow from './DataTableRow.svelte';
	import { resolveSlot } from '../drag/dropTarget.ts';
	import type { FlatItem } from './flattenRows.ts';
	import type { InlineCreate } from '../inline-add/inlineCreate.svelte.ts';
	import { INDENT_PX, ROW_HEIGHT_PX, SELECTION_COLUMN_PX } from './layout.ts';
	import type { RowDrag } from '../drag/rowDrag.svelte.ts';
	import RowGapAdd from '../inline-add/RowGapAdd.svelte';
	import { untrack } from 'svelte';
	import { finishGlides, glideRows, prefersReducedMotion } from './motion.ts';
	import { MarqueeSelect } from '../drag/marquee.svelte.ts';

	/** How close to a border the pointer must be for the "+" to show there. */
	const GAP_REACH_PX = 6;

	// The virtualised rows of DataTable: one component per kind of flat item.
	interface Props {
		items: FlatItem<TRow>[];
		/** New rows are loading: the current ones stay, dimmed. */
		busy?: boolean;
		virtualItems: VirtualItem[];
		totalSize: number;
		/** Rows on earlier pages: aria-rowindex counts across the whole set. */
		rowOffset?: number;
		domPrefix: string;
		activeIndex: number;
		modelRowsById: Map<string, Row<DataTableFeatures, TRow>>;
		columnsById: Map<string, DataColumn<TRow>>;
		selectable: boolean;
		rowActions: RowAction<TRow>[];
		treeMode: boolean;
		grouped: boolean;
		selectedSet: Set<string>;
		failedSet: Set<string>;
		onactivate: (index: number, columnId?: string) => void;
		editing: CellEditing<TRow>;
		/** The focused cell's column in the active row. */
		activeColumnId: string | undefined;
		oneditstart: (index: number, columnId: string) => void;
		oncommit: (
			index: number,
			columnId: string,
			value: unknown,
			move: 1 | -1 | 0 | undefined
		) => void;
		oncanceledit: () => void;
		/** Rows shown only as ancestors of rows that match the filters. */
		contextIds: ReadonlySet<string>;
		onopen: (row: TRow) => void;
		ontogglerow: (row: TRow) => void;
		ontogglegroup: (key: string) => void;
		onselectgroup: (rowIds: string[], selected: boolean) => void;
		/** The rows' element, for pointer maths. */
		element?: HTMLElement;
		/** Set when rows can be dragged. */
		drag?: RowDrag<TRow>;
		/** Set when rows can be added inline. */
		create?: InlineCreate;
		onaddgap: (gap: number) => void;
		/** Rows show an "open" (↗) button. */
		openable?: boolean;
		/** Set when rows can be selected: a rubber-band drag selects the rows it crosses. */
		onselectrows?: (ids: string[]) => void;
		onadd: (groupKey: string | undefined) => void;
		oncloseinput: () => void;
	}

	let {
		items,
		busy = false,
		virtualItems,
		totalSize,
		rowOffset = 0,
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
		editing,
		activeColumnId,
		oneditstart,
		oncommit,
		oncanceledit,
		contextIds,
		onopen,
		ontogglerow,
		ontogglegroup,
		onselectgroup,
		element = $bindable(),
		drag,
		create,
		onaddgap,
		openable = false,
		onselectrows,
		onadd,
		oncloseinput
	}: Props = $props();

	const level = (depth: number) => (treeMode || grouped ? depth + (grouped ? 2 : 1) : undefined);
	const drop = $derived(drag?.drop);
	const dragging = $derived((drag?.draggedIds.length ?? 0) > 0);
	/** Border under the pointer that shows the "+"; undefined = none. */
	let hoverGap = $state<number>();

	const marquee = new MarqueeSelect<TRow>({
		body: () => element,
		items: () => items,
		contextIds: () => contextIds,
		selectedIds: () => [...selectedSet],
		setSelectedIds: () => onselectrows
	});

	// Index of each item when the list last changed: a new order glides from there. Scrolling
	// never changes `items`, so it never animates; the first render has nothing to glide from.
	let lastIndexById = new Map<string, number>();
	$effect(() => {
		const next = new Map(items.map((item, index) => [item.id, index]));
		const before = lastIndexById;
		lastIndexById = next;
		if (before.size === 0 || !element || prefersReducedMotion()) return;
		const body = element;
		const viewport = body.parentElement?.clientHeight ?? 0;
		untrack(() =>
			glideRows(body, domPrefix, before, next, (index) => index * ROW_HEIGHT_PX, viewport)
		);
	});

	function trackGap(event: PointerEvent): void {
		if (!create || dragging || !element) return;
		const y = event.clientY - element.getBoundingClientRect().top;
		const gap = Math.round(y / ROW_HEIGHT_PX);
		const nearInput = items[gap - 1]?.kind === 'input' || items[gap]?.kind === 'input';
		const usable =
			Math.abs(y - gap * ROW_HEIGHT_PX) <= GAP_REACH_PX &&
			!nearInput &&
			resolveSlot(items, gap) !== undefined;
		hoverGap = usable ? gap : undefined;
	}
</script>

<div
	bind:this={element}
	role="rowgroup"
	data-busy={busy}
	class="relative transition-opacity data-[busy=true]:opacity-50"
	style:height="{totalSize}px"
	onpointermove={trackGap}
	onpointerdowncapture={() => element?.parentElement && finishGlides(element.parentElement)}
	onpointerdown={marquee.start}
	onpointerleave={() => (hoverGap = undefined)}
>
	{#each virtualItems as virtualItem (virtualItem.key)}
		{@const item = items[virtualItem.index]}
		{@const domId = `${domPrefix}-${item?.id}`}
		{@const active = virtualItem.index === activeIndex}
		{@const rowIndex = rowOffset + virtualItem.index + 2}
		{#if item?.kind === 'group'}
			<DataTableGroupRow
				{domId}
				label={item.label}
				tone={item.tone}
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
				onadd={create ? () => onadd(item.key) : undefined}
			/>
		{:else if item?.kind === 'input' && create}
			<DataTableInputRow
				{domId}
				level={level(item.depth)}
				{rowIndex}
				depth={item.depth}
				{selectable}
				top={virtualItem.start}
				{create}
				onclose={oncloseinput}
			/>
		{:else if item?.kind === 'add'}
			<DataTableAddRow
				{domId}
				level={level(0)}
				{rowIndex}
				{selectable}
				{active}
				top={virtualItem.start}
				onadd={() => onadd(item.groupKey)}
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
		{:else if item?.kind === 'row'}
			{@const row = modelRowsById.get(item.id)}
			{#if row}
				<DataTableRow
					{row}
					{columnsById}
					{domId}
					{openable}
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
					onactivate={(columnId) => onactivate(virtualItem.index, columnId)}
					onopen={() => onopen(row.original)}
					{editing}
					activeColumnId={active ? activeColumnId : undefined}
					oneditstart={(columnId) => oneditstart(virtualItem.index, columnId)}
					oncommit={(columnId, value, move) => oncommit(virtualItem.index, columnId, value, move)}
					{oncanceledit}
					filterContext={contextIds.has(item.id)}
					ondragstart={drag ? (event) => drag.start(event, item.id) : undefined}
					dragging={drag?.moving.has(item.id)}
					dropInto={drop?.kind === 'nest' && drop.index === virtualItem.index}
				/>
			{/if}
		{/if}
	{/each}
	{#if drop?.kind === 'line'}
		{@const left = (selectable ? SELECTION_COLUMN_PX : 0) + drop.depth * (treeMode ? INDENT_PX : 0)}
		<div
			aria-hidden="true"
			data-drop-line="true"
			class="pointer-events-none absolute z-10 h-0.5 -translate-y-1/2 bg-primary"
			style:top="{drop.lineIndex * ROW_HEIGHT_PX}px"
			style:left="{left}px"
			style:width="calc(var(--dt-width) - {left}px)"
		></div>
	{/if}
	{#if marquee.box}
		<div
			aria-hidden="true"
			data-marquee-box="true"
			class="pointer-events-none absolute z-20 rounded-sm border border-primary bg-primary/10"
			style:left="{marquee.box.left}px"
			style:top="{marquee.box.top}px"
			style:width="{marquee.box.width}px"
			style:height="{marquee.box.height}px"
		></div>
	{/if}
	{#if hoverGap !== undefined && !dragging}
		{@const gap = hoverGap}
		<RowGapAdd top={gap * ROW_HEIGHT_PX} onadd={() => onaddgap(gap)} />
	{/if}
</div>
