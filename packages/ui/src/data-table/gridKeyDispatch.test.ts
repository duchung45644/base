import { describe, expect, it } from 'vitest';
import type { FlatItem } from './flattenRows.ts';
import { dispatchGridKey, type GridKeyContext } from './gridKeyDispatch.ts';
import { INPUT_ITEM_ID } from './inlineItems.ts';

describe('dispatchGridKey on the input row', () => {
	it('focuses the text box on Enter', () => {
		let focused = 0;
		const items = [{ kind: 'input', id: INPUT_ITEM_ID, depth: 0 }] as unknown as FlatItem<never>[];
		const noop = () => {};
		const context: GridKeyContext<never> = {
			items,
			activeIndex: 0,
			anchorIndex: 0,
			treeMode: false,
			grouped: false,
			selectable: true,
			selectedIds: [],
			visibleRowIds: [],
			setSelectedIds: noop,
			moveTo: noop,
			toggleRowSelected: noop,
			openRow: noop,
			expandRow: noop,
			collapseRow: noop,
			toggleGroup: noop,
			focusInput: () => focused++
		};
		const event = { key: 'Enter', preventDefault: noop } as unknown as KeyboardEvent;
		dispatchGridKey(event, context);
		expect(focused).toBe(1);
	});
});
