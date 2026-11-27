// Cell focus inside a row (WAI-ARIA grid and treegrid patterns). Pure, so each rule is unit-tested.
//
// A row is focused as a whole until ArrowRight goes into its cells (on a tree row: once it is
// open, or when it is a leaf). Then ArrowLeft/Right step between cells, and ArrowLeft on the
// first cell goes back to the whole row, where ArrowLeft again closes it or steps to its parent.
import type { FlatItem } from '../body/flattenRows.ts';

export type CellKeyEffect =
	/** Focus moves to this cell; undefined = back to the whole row. */
	| { kind: 'cell'; columnId: string | undefined }
	/** The row itself is focused: the tree rules apply (treeKeys.ts). */
	| { kind: 'row' }
	| { kind: 'none' };

export function resolveCellKey(
	columnIds: string[],
	activeColumnId: string | undefined,
	direction: 'expand' | 'collapse'
): CellKeyEffect {
	const index = activeColumnId === undefined ? -1 : columnIds.indexOf(activeColumnId);
	if (index < 0) return { kind: 'row' };
	if (direction === 'expand') {
		const next = columnIds[index + 1];
		return next === undefined ? { kind: 'none' } : { kind: 'cell', columnId: next };
	}
	return { kind: 'cell', columnId: columnIds[index - 1] };
}

export interface CellPlace {
	index: number;
	columnId: string;
}

/**
 * The editable cell after (step 1) or before (step -1) `from`, in reading order: along the row,
 * then on to the following rows. Undefined when there is none.
 */
export function findEditableCell<TRow>(
	items: FlatItem<TRow>[],
	columnIds: string[],
	from: CellPlace,
	step: 1 | -1,
	isEditable: (row: TRow, columnId: string) => boolean
): CellPlace | undefined {
	const firstColumn = step === 1 ? 0 : columnIds.length - 1;
	let column = columnIds.indexOf(from.columnId) + step;
	for (let index = from.index; index >= 0 && index < items.length; index += step) {
		const item = items[index];
		if (item.kind === 'row') {
			for (; column >= 0 && column < columnIds.length; column += step) {
				if (isEditable(item.row, columnIds[column])) return { index, columnId: columnIds[column] };
			}
		}
		column = firstColumn;
	}
	return undefined;
}
