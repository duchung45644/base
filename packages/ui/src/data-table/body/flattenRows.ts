// Turns sorted rows plus group and tree state into the one flat list the virtualizer draws:
// group header | data row | loading placeholder. Pure, so every rule is unit-tested.
//
// Why not TanStack's getSubRows/grouping: its core row model is memoised on `data`, so children
// that arrive later through the caller's own state would not re-run it. Instead DataTable hands
// TanStack every known row as one flat list (it sorts them all), and this module puts each row
// back under its parent, keeping the sorted order among siblings.

/** Colour of a group's label pill. */
export type GroupTone = 'neutral' | 'info' | 'success' | 'warning' | 'danger';

export interface RowGroup {
	/** Empty (or missing) = the rows that have no value: one group labelled "(None)". */
	key: string;
	label: string;
	tone?: GroupTone;
}

export interface TreeIndex<TRow> {
	/** Every known row: the top-level ones and every loaded descendant, depth first. */
	all: TRow[];
	/** Parent id of each child row; top-level rows are absent. */
	parentOf: Map<string, string>;
}

export type FlatItem<TRow> =
	| {
			kind: 'group';
			id: string;
			key: string;
			label: string;
			tone: GroupTone;
			/** Top-level rows of the group that are loaded. */
			count: number;
			/** The caller's count, e.g. the server's total, when it knows more than is loaded. */
			total: number | undefined;
			collapsed: boolean;
			/** Every loaded row in the group, descendants included: what its checkbox selects. */
			rowIds: string[];
			/** Position among the groups, 1-based, for aria-posinset / aria-setsize. */
			position: number;
			siblingCount: number;
	  }
	| {
			kind: 'row';
			id: string;
			row: TRow;
			depth: number;
			parentId: string | undefined;
			/** Group of the row's top-level ancestor; undefined when the table is not grouped. */
			groupKey: string | undefined;
			expandable: boolean;
			expanded: boolean;
			/** Position among its siblings, 1-based, for aria-posinset / aria-setsize. */
			position: number;
			siblingCount: number;
	  }
	| { kind: 'loading'; id: string; parentId: string; depth: number }
	/** The inline "new row" input (inlineItems.ts places it). */
	| {
			kind: 'input';
			id: string;
			parentId: string | undefined;
			depth: number;
			groupKey: string | undefined;
	  }
	/** "Add row" in an empty table or an empty open group (inlineItems.ts places it). */
	| { kind: 'add'; id: string; parentId: undefined; depth: 0; groupKey: string | undefined };

export interface FlattenInput<TRow> {
	/** Every known row in display order (TanStack's sorted output). */
	sorted: TRow[];
	getRowId: (row: TRow) => string;
	parentOf: Map<string, string>;
	hasChildren: (row: TRow) => boolean;
	expandedIds: ReadonlySet<string>;
	loadingIds: ReadonlySet<string>;
	groupBy?: (row: TRow) => RowGroup;
	/** Group keys in the order to show; groups not listed follow in order of first appearance.
	 *  A `RowGroup` entry also names the group when it has no rows to take a label from. */
	groupOrder?: (string | RowGroup)[];
	/** Listed groups (groupOrder) are shown even with no rows. */
	showEmptyGroups?: boolean;
	groupTotals?: Record<string, number>;
	collapsedGroupKeys: ReadonlySet<string>;
	/** Label of the group of rows without a key, e.g. "(None)". */
	noneLabel?: string;
	/** Ancestors shown only as filter context: left out of a group's selectable `rowIds`. */
	contextIds?: ReadonlySet<string>;
}

/** Walks the caller's tree: `getChildren` returning undefined means "not loaded yet". */
export function collectTree<TRow>(
	rows: TRow[],
	getRowId: (row: TRow) => string,
	getChildren: ((row: TRow) => TRow[] | undefined) | undefined
): TreeIndex<TRow> {
	const all: TRow[] = [];
	const parentOf = new Map<string, string>();
	const visit = (row: TRow, parentId: string | undefined) => {
		const id = getRowId(row);
		all.push(row);
		if (parentId !== undefined) parentOf.set(id, parentId);
		for (const child of getChildren?.(row) ?? []) visit(child, id);
	};
	for (const row of rows) visit(row, undefined);
	return { all, parentOf };
}

export const groupItemId = (key: string) => `group:${key}`;
const LOADING_PREFIX = 'loading:';
export const loadingItemId = (parentId: string) => `${LOADING_PREFIX}${parentId}`;
/** The row a loading placeholder id stands for; undefined for any other id. */
export const loadingParentId = (id: string) =>
	id.startsWith(LOADING_PREFIX) ? id.slice(LOADING_PREFIX.length) : undefined;

function orderGroups(firstSeen: string[], groupOrder: string[], includeEmpty: boolean): string[] {
	const present = new Set(firstSeen);
	const listed = groupOrder.filter((key) => includeEmpty || present.has(key));
	const listedSet = new Set(listed);
	const unlisted = firstSeen.filter((key) => !listedSet.has(key));
	// The (None) group goes last unless the caller placed it, as Jira and Linear do.
	const rest = [...unlisted.filter((key) => key !== ''), ...unlisted.filter((key) => key === '')];
	return [...listed, ...rest];
}

/** A missing key (the caller's null/undefined too) is the empty key, labelled `noneLabel`. */
function normalizeGroup(group: RowGroup, noneLabel: string): RowGroup {
	const key = group.key ?? '';
	return key === '' ? { ...group, key, label: noneLabel } : group;
}

export function flattenRows<TRow>(input: FlattenInput<TRow>): FlatItem<TRow>[] {
	const { getRowId, parentOf } = input;
	const childrenOf = new Map<string, TRow[]>();
	const roots: TRow[] = [];
	for (const row of input.sorted) {
		const parentId = parentOf.get(getRowId(row));
		if (parentId === undefined) roots.push(row);
		else childrenOf.set(parentId, [...(childrenOf.get(parentId) ?? []), row]);
	}

	const emitSubtree = (
		siblings: TRow[],
		depth: number,
		parentId: string | undefined,
		groupKey: string | undefined
	) => {
		const out: FlatItem<TRow>[] = [];
		siblings.forEach((row, index) => {
			const id = getRowId(row);
			const expandable = input.hasChildren(row);
			const expanded = expandable && input.expandedIds.has(id);
			out.push({
				kind: 'row',
				id,
				row,
				depth,
				parentId,
				groupKey,
				expandable,
				expanded,
				position: index + 1,
				siblingCount: siblings.length
			});
			if (!expanded) return;
			if (input.loadingIds.has(id))
				out.push({ kind: 'loading', id: loadingItemId(id), parentId: id, depth: depth + 1 });
			else out.push(...emitSubtree(childrenOf.get(id) ?? [], depth + 1, id, groupKey));
		});
		return out;
	};

	const groupBy = input.groupBy;
	if (!groupBy) return emitSubtree(roots, 0, undefined, undefined);

	const byKey = new Map<string, { group: RowGroup; rows: TRow[] }>();
	const noneLabel = input.noneLabel ?? '';
	for (const row of roots) {
		const group = normalizeGroup(groupBy(row), noneLabel);
		const bucket = byKey.get(group.key) ?? { group, rows: [] };
		bucket.rows.push(row);
		byKey.set(group.key, bucket);
	}

	const descendantIds = (row: TRow): string[] => {
		const id = getRowId(row);
		return [id, ...(childrenOf.get(id) ?? []).flatMap(descendantIds)];
	};

	const listed = (input.groupOrder ?? []).map((entry) =>
		normalizeGroup(typeof entry === 'string' ? { key: entry, label: entry } : entry, noneLabel)
	);
	const keys = orderGroups(
		[...byKey.keys()],
		listed.map((group) => group.key),
		input.showEmptyGroups ?? false
	);
	const listedByKey = new Map(listed.map((group) => [group.key, group]));
	return keys.flatMap((key, index) => {
		const { group, rows } = byKey.get(key) ?? {
			group: listedByKey.get(key) ?? normalizeGroup({ key, label: key }, noneLabel),
			rows: []
		};
		const collapsed = input.collapsedGroupKeys.has(key);
		const header: FlatItem<TRow> = {
			kind: 'group',
			id: groupItemId(key),
			key,
			label: group.label,
			tone: group.tone ?? 'neutral',
			count: rows.length,
			total: input.groupTotals?.[key],
			collapsed,
			rowIds: rows.flatMap(descendantIds).filter((id) => !input.contextIds?.has(id)),
			position: index + 1,
			siblingCount: keys.length
		};
		return collapsed ? [header] : [header, ...emitSubtree(rows, 0, undefined, key)];
	});
}
