// What ArrowRight / ArrowLeft do on a tree or group row (WAI-ARIA treegrid pattern). Pure, so
// each rule is unit-tested without a browser.
import { loadingParentId, type FlatItem } from '../body/flattenRows.ts';

export type TreeKeyEffect =
	| { kind: 'expandRow'; id: string }
	| { kind: 'collapseRow'; id: string }
	| { kind: 'toggleGroup'; key: string }
	| { kind: 'move'; to: number }
	/** ArrowRight on an open row or a leaf: focus moves into the row's first cell. */
	| { kind: 'enterCells' }
	| { kind: 'none' };

const NONE: TreeKeyEffect = { kind: 'none' };

/** Right: open a closed row, else go into its cells. Left: close an open row, or step up.
 *  (Moving between cells, and from the first cell back to the row, is cellKeys.ts.) */
export function resolveTreeKey<TRow>(
	items: FlatItem<TRow>[],
	active: number,
	direction: 'expand' | 'collapse'
): TreeKeyEffect {
	const item = items[active];
	if (!item) return NONE;
	const next = items[active + 1];

	if (item.kind === 'group') {
		if (direction === 'expand') {
			if (item.collapsed) return { kind: 'toggleGroup', key: item.key };
			return next && next.kind !== 'group' ? { kind: 'move', to: active + 1 } : NONE;
		}
		return item.collapsed ? NONE : { kind: 'toggleGroup', key: item.key };
	}

	if (direction === 'expand') {
		if (item.kind !== 'row') return NONE;
		if (item.expandable && !item.expanded) return { kind: 'expandRow', id: item.id };
		return { kind: 'enterCells' };
	}

	if (item.kind === 'row' && item.expanded) return { kind: 'collapseRow', id: item.id };
	return moveToOwner(items, active, item.parentId);
}

/** The parent row, or for a top-level row the group header above it. */
function moveToOwner<TRow>(
	items: FlatItem<TRow>[],
	active: number,
	parentId: string | undefined
): TreeKeyEffect {
	for (let index = active - 1; index >= 0; index--) {
		const candidate = items[index];
		if (parentId === undefined ? candidate.kind === 'group' : candidate.id === parentId) {
			return { kind: 'move', to: index };
		}
	}
	return NONE;
}

/**
 * Index of the item to show as active for `id`: the item itself, or when a collapse hid it,
 * the nearest visible owner (parent row, then the group header), as the treegrid pattern asks.
 * -1 when neither the item nor any owner is listed (the row was removed).
 */
export function findVisibleOwner<TRow>(
	items: FlatItem<TRow>[],
	id: string,
	parentOf: ReadonlyMap<string, string>
): number {
	const indexById = new Map(items.map((item, index) => [item.id, index]));
	// A loading placeholder is owned by the row whose children it stands for.
	let current: string | undefined = indexById.has(id) ? id : (loadingParentId(id) ?? id);
	while (current !== undefined) {
		const index = indexById.get(current);
		if (index !== undefined) return index;
		const parentId = parentOf.get(current);
		if (parentId === undefined) {
			const top = current;
			return items.findIndex((item) => item.kind === 'group' && item.rowIds.includes(top));
		}
		current = parentId;
	}
	return -1;
}
