// Column order: the full list of column ids, hidden ones included, so a column shown again comes
// back where it was. Pure, so every rule is unit-tested.

/** Where a moved column goes: before one column, or after one. */
export type ColumnPlace = { beforeId: string } | { afterId: string };

/** The caller's order with unknown ids dropped and unlisted columns added in definition order. */
export function resolveColumnOrder(order: string[], columnIds: string[]): string[] {
	const known = new Set(columnIds);
	const listed = [...new Set(order.filter((id) => known.has(id)))];
	const listedSet = new Set(listed);
	return [...listed, ...columnIds.filter((id) => !listedSet.has(id))];
}

export function placeColumn(order: string[], id: string, place: ColumnPlace): string[] {
	const anchor = 'beforeId' in place ? place.beforeId : place.afterId;
	if (anchor === id) return order;
	const rest = order.filter((other) => other !== id);
	const index = rest.indexOf(anchor);
	if (index < 0) return order;
	const at = 'beforeId' in place ? index : index + 1;
	return [...rest.slice(0, at), id, ...rest.slice(at)];
}

/** One step left or right among the movable columns on screen; undefined at either end. */
export function neighbourPlace(
	movableIds: string[],
	id: string,
	direction: 'left' | 'right'
): ColumnPlace | undefined {
	const index = movableIds.indexOf(id);
	if (index < 0) return undefined;
	if (direction === 'left') return index > 0 ? { beforeId: movableIds[index - 1] } : undefined;
	return index < movableIds.length - 1 ? { afterId: movableIds[index + 1] } : undefined;
}

/** The place of a drop in gap `gap` (0 = before the first movable column, n = after the last). */
export function gapPlace(movableIds: string[], gap: number): ColumnPlace | undefined {
	if (movableIds.length === 0) return undefined;
	return gap < movableIds.length
		? { beforeId: movableIds[Math.max(0, gap)] }
		: { afterId: movableIds[movableIds.length - 1] };
}
