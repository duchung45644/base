// What ArrowRight / ArrowLeft do on a tree or group row (WAI-ARIA treegrid pattern). Pure, so
// each rule is unit-tested without a browser.
import type { FlatItem } from './flattenRows.ts';

export type TreeKeyEffect =
	| { kind: 'expandRow'; id: string }
	| { kind: 'collapseRow'; id: string }
	| { kind: 'toggleGroup'; key: string }
	| { kind: 'move'; to: number }
	| { kind: 'none' };

const NONE: TreeKeyEffect = { kind: 'none' };

/** Right: open a closed row, or step to its first child. Left: close an open row, or step up. */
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
		if (item.kind !== 'row' || !item.expandable) return NONE;
		if (!item.expanded) return { kind: 'expandRow', id: item.id };
		const firstChild = next && next.kind !== 'group' && next.parentId === item.id;
		return firstChild ? { kind: 'move', to: active + 1 } : NONE;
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
