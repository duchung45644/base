// Filters with tree rows: a row that matches is shown under its ancestors even when they do not
// match, as Linear and Notion do, so a sub-row never appears without the path that leads to it.
// The ancestors added this way are "context" rows: DataTable shows them dimmed.

/**
 * `rows` in their original order, keeping those in `kept` and every ancestor of a kept row.
 * Children of a kept row are not added: they stay only when they match themselves.
 */
export function keepWithAncestors<TRowModel extends { id: string }>(
	rows: TRowModel[],
	kept: ReadonlySet<string>,
	parentOf: ReadonlyMap<string, string>
): TRowModel[] {
	const shown = new Set(kept);
	for (const id of kept) {
		let parentId = parentOf.get(id);
		while (parentId !== undefined && !shown.has(parentId)) {
			shown.add(parentId);
			parentId = parentOf.get(parentId);
		}
	}
	return rows.filter((row) => shown.has(row.id));
}

/** Rows shown only as context: some filter rejected them (TanStack's per-row filter flags). */
export function listContextIds(
	rows: { id: string; columnFilters?: Record<string, boolean> }[]
): Set<string> {
	return new Set(
		rows.flatMap((row) => (Object.values(row.columnFilters ?? {}).includes(false) ? [row.id] : []))
	);
}

/**
 * `selectedIds` without the rows the filters reject (gone from the model, or only context).
 * Returns the same array when nothing is dropped, so writing it back does not re-trigger.
 */
export function keepMatched(
	selectedIds: string[],
	modelRowIds: ReadonlyMap<string, unknown>,
	contextIds: ReadonlySet<string>
): string[] {
	const kept = selectedIds.filter((id) => modelRowIds.has(id) && !contextIds.has(id));
	return kept.length === selectedIds.length ? selectedIds : kept;
}
