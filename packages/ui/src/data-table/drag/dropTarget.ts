// Where moved or new rows land: one rule for the drag drop line, the "+" between rows and the
// Alt+Arrow keys. Pure, so every rule is unit-tested without a browser. Rows are all
// ROW_HEIGHT_PX tall (the virtualizer has no measured sizes), so a y maps straight to an item.
import type { MoveTarget } from '../dataTable.types.ts';
import type { FlatItem } from '../body/flattenRows.ts';

export type DropResult =
	| {
			kind: 'line';
			/** Item index the line is drawn above (items.length = below the last). */ lineIndex: number;
			depth: number;
			target: MoveTarget;
	  }
	| {
			kind: 'nest';
			/** Item index of the row that becomes the parent. */ index: number;
			target: MoveTarget;
	  };

/** The middle half of a row: dropping there nests; the top and bottom quarters reorder. */
export function inNestZone(top: number, height: number, y: number): boolean {
	return y > top + height / 4 && y < top + height - height / 4;
}

/** The dragged rows plus every row drawn under them: they all move together. */
export function listMovingIds<TRow>(
	items: FlatItem<TRow>[],
	dragged: Iterable<string>
): Set<string> {
	const draggedIds = new Set(dragged);
	const moving = new Set<string>();
	let insideDepth: number | undefined;
	for (const item of items) {
		if (item.kind === 'group') {
			insideDepth = undefined;
			continue;
		}
		if (insideDepth !== undefined && item.depth > insideDepth) {
			moving.add(item.id);
			continue;
		}
		insideDepth = draggedIds.has(item.id) ? item.depth : undefined;
		if (insideDepth !== undefined) moving.add(item.id);
	}
	return moving;
}

type Neighbour<TRow> = FlatItem<TRow> | undefined;

/** Items that can be a neighbour of the slot: rows not moving, and group headers. */
function isAnchor<TRow>(item: FlatItem<TRow>, moving: ReadonlySet<string>): boolean {
	return item.kind === 'group' || (item.kind === 'row' && !moving.has(item.id));
}

/**
 * The place of the border above item `gap` (gap = items.length: below the last item), and
 * the depth to draw it at. The row below the border decides (the new row goes before it);
 * with no row below in the same run, the row above does (after it); under a group header with
 * no row, the group's end. undefined where nothing can go (above the first group header).
 */
export function resolveSlot<TRow>(
	items: FlatItem<TRow>[],
	gap: number,
	moving: ReadonlySet<string> = new Set()
): { target: MoveTarget; depth: number } | undefined {
	let previous: Neighbour<TRow>;
	for (let index = gap - 1; index >= 0 && !previous; index--) {
		if (isAnchor(items[index], moving)) previous = items[index];
	}
	let next: Neighbour<TRow>;
	for (let index = gap; index < items.length && !next; index++) {
		if (isAnchor(items[index], moving)) next = items[index];
	}
	if (next?.kind === 'row') return { target: placeNear(next, 'beforeId'), depth: next.depth };
	if (previous?.kind === 'row')
		return { target: placeNear(previous, 'afterId'), depth: previous.depth };
	if (previous?.kind === 'group')
		return { target: { parentId: null, groupKey: previous.key }, depth: 0 };
	if (!previous && !next && items.every((item) => item.kind !== 'group'))
		return { target: { parentId: null }, depth: 0 };
	return undefined;
}

function placeNear<TRow>(
	row: Extract<FlatItem<TRow>, { kind: 'row' }>,
	side: 'beforeId' | 'afterId'
): MoveTarget {
	return { parentId: row.parentId ?? null, groupKey: row.groupKey, [side]: row.id };
}

export interface DropInput<TRow> {
	items: FlatItem<TRow>[];
	/** Pointer y inside the rows (0 = top of the first item). */
	y: number;
	rowHeight: number;
	/** Rows being dragged, and every row drawn under them. */
	moving: ReadonlySet<string>;
	/** Tree rows on: the middle of a row nests. */
	nest: boolean;
	/** Current parent of each dragged top row: nesting into it would change nothing. */
	draggedParentIds: (string | undefined)[];
}

/** Drop target under the pointer: nest into a row, or a line between rows. */
export function resolveDrop<TRow>(input: DropInput<TRow>): DropResult | undefined {
	const { items, y, rowHeight, moving } = input;
	if (items.length === 0) return undefined;
	const index = Math.min(items.length - 1, Math.max(0, Math.floor(y / rowHeight)));
	const item = items[index];
	const top = index * rowHeight;
	const onlyParent = input.draggedParentIds.every((parentId) => parentId === item.id);
	if (
		input.nest &&
		item.kind === 'row' &&
		!moving.has(item.id) &&
		!onlyParent &&
		inNestZone(top, rowHeight, y)
	) {
		return { kind: 'nest', index, target: { parentId: item.id, groupKey: item.groupKey } };
	}
	const gap = y < top + rowHeight / 2 ? index : index + 1;
	const slot = resolveSlot(items, gap, moving);
	return slot && { kind: 'line', lineIndex: gap, depth: slot.depth, target: slot.target };
}

/** Alt+ArrowUp/Down: the active row swaps place with its previous / next sibling. */
export function resolveKeyboardMove<TRow>(
	items: FlatItem<TRow>[],
	active: number,
	direction: 'up' | 'down'
): MoveTarget | undefined {
	const item = items[active];
	if (item?.kind !== 'row') return undefined;
	const step = direction === 'up' ? -1 : 1;
	for (let index = active + step; index >= 0 && index < items.length; index += step) {
		const other = items[index];
		if (other.kind === 'group') return undefined;
		if (other.kind !== 'row' || other.depth > item.depth) continue;
		if (other.depth < item.depth) return undefined;
		return placeNear(other, direction === 'up' ? 'beforeId' : 'afterId');
	}
	return undefined;
}

/**
 * Rows a drag picked up: a checked row takes every checked row on screen with it (display
 * order), any other row goes alone. A row whose parent is picked up too travels inside it, so
 * only the top ones are returned.
 */
export function pickDraggedIds<TRow>(
	items: FlatItem<TRow>[],
	id: string,
	selectedIds: string[],
	parentOf: ReadonlyMap<string, string>
): string[] {
	const selected = new Set(selectedIds);
	if (!selected.has(id) || selected.size < 2) return [id];
	const insideAnother = (rowId: string): boolean => {
		for (let parent = parentOf.get(rowId); parent !== undefined; parent = parentOf.get(parent)) {
			if (selected.has(parent)) return true;
		}
		return false;
	};
	return items.flatMap((item) =>
		item.kind === 'row' && selected.has(item.id) && !insideAnother(item.id) ? [item.id] : []
	);
}
