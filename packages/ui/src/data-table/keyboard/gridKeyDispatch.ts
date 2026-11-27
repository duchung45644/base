// What DataTable does with a key press on its body: maps the key (keyboard.ts), then applies it
// to focus, selection and open/closed state through the callbacks the table hands over.
import type { FlatItem } from '../body/flattenRows.ts';
import { resolveCellKey } from '../editing/cellKeys.ts';
import { mapTableKey } from './keyboard.ts';
import { resolveTreeKey } from '../tree/treeKeys.ts';

export interface GridKeyContext<TRow> {
	items: FlatItem<TRow>[];
	activeIndex: number;
	anchorIndex: number;
	treeMode: boolean;
	grouped: boolean;
	selectable: boolean;
	selectedIds: string[];
	/** Rows on screen: what select-all covers. */
	visibleRowIds: string[];
	setSelectedIds: (ids: string[]) => void;
	moveTo: (index: number, anchor: boolean) => void;
	toggleRowSelected: (id: string) => void;
	openRow: (id: string) => void;
	expandRow: (row: TRow) => void;
	collapseRow: (id: string) => void;
	toggleGroup: (key: string) => void;
	/** Alt+Arrow on a row; absent when rows cannot be moved. */
	moveRow?: (index: number, direction: 'up' | 'down') => void;
	/** Enter or Space on the open input row: focus goes into its text box. */
	focusInput?: () => void;
	/** Enter or Space on an "Add row" item, Shift+Enter on a group header. */
	openAdd?: (groupKey: string | undefined) => void;
	/** Data columns on screen, in order: where ArrowLeft/Right move the cell focus. */
	columnIds: string[];
	/** The focused cell's column; undefined = the whole row is focused. */
	activeColumnId: string | undefined;
	setActiveColumn: (columnId: string | undefined) => void;
	/** Enter or F2 on a cell: starts editing it; false when the cell is not editable. */
	startEdit?: (rowId: string, columnId: string) => boolean;
}

export function dispatchGridKey<TRow>(event: KeyboardEvent, context: GridKeyContext<TRow>): void {
	// Header controls (sort, filter, column menu) own their keys; only body keys drive the grid.
	if (isFromHeader(event.target)) return;
	const { items, activeIndex } = context;
	const action = mapTableKey(event, activeIndex, items.length);
	if (action.kind === 'none') return;
	const item = items[activeIndex];
	if (action.kind === 'expand' || action.kind === 'collapse') {
		event.preventDefault();
		applyHorizontalKey(context, action.kind);
		return;
	}
	const cellColumn = item?.kind === 'row' ? context.activeColumnId : undefined;
	if (action.kind === 'edit' || (action.kind === 'open' && cellColumn !== undefined)) {
		event.preventDefault();
		const editing =
			cellColumn !== undefined && item && context.startEdit?.(item.id, cellColumn) === true;
		// Enter on a cell that cannot be edited still opens the row.
		if (!editing && action.kind === 'open' && item) context.openRow(item.id);
		return;
	}
	if (action.kind === 'moveRow') {
		if (!context.moveRow) return;
		event.preventDefault();
		context.moveRow(activeIndex, action.direction);
		return;
	}
	if (action.kind === 'add') {
		if (item?.kind !== 'group' || !context.openAdd) return;
		event.preventDefault();
		context.openAdd(item.key);
		return;
	}
	event.preventDefault();
	if (item?.kind === 'add' && (action.kind === 'toggle' || action.kind === 'open')) {
		context.openAdd?.(item.groupKey);
		return;
	}
	if (item?.kind === 'input' && (action.kind === 'toggle' || action.kind === 'open')) {
		context.focusInput?.();
		return;
	}
	if (item?.kind === 'group' && (action.kind === 'toggle' || action.kind === 'open')) {
		// Space selects (grid convention) when rows are selectable; Enter and arrows fold.
		if (action.kind === 'toggle' && context.selectable) {
			const selectedSet = new Set(context.selectedIds);
			const selected = item.rowIds.filter((id) => selectedSet.has(id)).length;
			selectGroup(context, item.rowIds, selected < item.rowIds.length);
		} else context.toggleGroup(item.key);
		return;
	}
	const activeId = item?.kind === 'row' ? item.id : undefined;
	switch (action.kind) {
		case 'move':
			context.moveTo(action.to, true);
			break;
		case 'extend':
			if (context.selectable) selectRange(context, context.anchorIndex, action.to);
			context.moveTo(action.to, false);
			break;
		case 'toggle':
			if (context.selectable && activeId !== undefined) context.toggleRowSelected(activeId);
			break;
		case 'open':
			if (activeId !== undefined) context.openRow(activeId);
			break;
		case 'selectAll':
			if (context.selectable) selectGroup(context, context.visibleRowIds, true);
			break;
		case 'clearSelection':
			context.setSelectedIds([]);
			break;
	}
}

/** ArrowLeft/Right: between cells, then the tree rules on the whole row (cellKeys.ts). */
function applyHorizontalKey<TRow>(
	context: GridKeyContext<TRow>,
	direction: 'expand' | 'collapse'
): void {
	const { items, activeIndex } = context;
	const item = items[activeIndex];
	if (item?.kind === 'row') {
		const cell = resolveCellKey(context.columnIds, context.activeColumnId, direction);
		if (cell.kind === 'cell') context.setActiveColumn(cell.columnId);
		if (cell.kind !== 'row') return;
	} else if (!context.treeMode && !context.grouped) return;
	const effect = resolveTreeKey(items, activeIndex, direction);
	switch (effect.kind) {
		case 'enterCells':
			if (context.columnIds.length > 0) context.setActiveColumn(context.columnIds[0]);
			break;
		case 'expandRow':
			if (item?.kind === 'row') context.expandRow(item.row);
			break;
		case 'collapseRow':
			context.collapseRow(effect.id);
			break;
		case 'toggleGroup':
			context.toggleGroup(effect.key);
			break;
		case 'move':
			context.moveTo(effect.to, true);
			break;
	}
}

function selectRange<TRow>(context: GridKeyContext<TRow>, from: number, to: number): void {
	const [low, high] = from < to ? [from, to] : [to, from];
	const ids = context.items
		.slice(low, high + 1)
		.flatMap((item) => (item.kind === 'row' ? [item.id] : []));
	context.setSelectedIds([...new Set([...context.selectedIds, ...ids])]);
}

/** Selects or unselects `rowIds`, leaving every other selected row as it is. */
export function selectGroup<TRow>(
	context: Pick<GridKeyContext<TRow>, 'selectedIds' | 'setSelectedIds'>,
	rowIds: string[],
	selected: boolean
): void {
	const ids = new Set(rowIds);
	const rest = context.selectedIds.filter((id) => !ids.has(id));
	context.setSelectedIds(selected ? [...rest, ...rowIds] : rest);
}

/** True for a key pressed on a header control. Duck-typed: the unit tests run without a DOM. */
function isFromHeader(target: EventTarget | null): boolean {
	return !!target && 'closest' in target && !!(target as Element).closest('[role=columnheader]');
}
