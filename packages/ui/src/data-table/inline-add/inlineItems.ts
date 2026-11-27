// Adds the inline-create items to the flat list: the "new row" input where the user opened it,
// and an "Add row" item in an empty table or an empty open group. Pure and unit-tested; the
// virtualizer draws them like any other item, so the input scrolls with the rows.
import type { MoveTarget } from '../dataTable.types.ts';
import type { FlatItem } from '../body/flattenRows.ts';

/**
 * Where the input row is drawn and where the row typed into it will go. The input is drawn
 * right above the item that follows the spot, never below the one before it: rows saved from
 * it then land above it, so it never moves in the DOM (a moved input loses focus).
 */
export interface InputPlace {
	target: MoveTarget;
	/** Item the input is drawn above; undefined = at the end. */
	beforeItemId: string | undefined;
	depth: number;
}

export const INPUT_ITEM_ID = 'input:new';
const ADD_PREFIX = 'add:';
export const addItemId = (groupKey: string | undefined) => `${ADD_PREFIX}${groupKey ?? ''}`;

export function withCreateItems<TRow>(
	items: FlatItem<TRow>[],
	creatable: boolean,
	place: InputPlace | undefined
): FlatItem<TRow>[] {
	if (!creatable) return items;
	const out = withAddItems(items, place);
	if (!place) return out;
	const input: FlatItem<TRow> = {
		kind: 'input',
		id: INPUT_ITEM_ID,
		parentId: place.target.parentId ?? undefined,
		depth: place.depth,
		groupKey: place.target.groupKey
	};
	const at = insertionIndex(out, place);
	return [...out.slice(0, at), input, ...out.slice(at)];
}

function withAddItems<TRow>(
	items: FlatItem<TRow>[],
	place: InputPlace | undefined
): FlatItem<TRow>[] {
	// An add item stands where the input would open; with the input open there it is not needed.
	const skip = (groupKey: string | undefined) =>
		place !== undefined && place.target.parentId === null && place.target.groupKey === groupKey;
	const addItem = (groupKey: string | undefined): FlatItem<TRow> => ({
		kind: 'add',
		id: addItemId(groupKey),
		parentId: undefined,
		depth: 0,
		groupKey
	});
	if (items.length === 0) return skip(undefined) ? [] : [addItem(undefined)];
	return items.flatMap((item, index) => {
		const emptyOpenGroup =
			item.kind === 'group' && !item.collapsed && items[index + 1]?.kind !== 'row';
		return emptyOpenGroup && !skip(item.key) ? [item, addItem(item.key)] : [item];
	});
}

function insertionIndex<TRow>(items: FlatItem<TRow>[], place: InputPlace): number {
	const at = items.findIndex((item) => item.id === place.beforeItemId);
	// No such item (the end, or it left the list, e.g. its group was folded): at the end.
	return at < 0 ? items.length : at;
}
