import { describe, expect, it } from 'vitest';
import {
	inNestZone,
	listMovingIds,
	pickDraggedIds,
	resolveDrop,
	resolveKeyboardMove,
	resolveSlot
} from './dropTarget.ts';
import type { FlatItem } from '../body/flattenRows.ts';

const H = 40;

const row = (id: string, depth = 0, parentId?: string, groupKey?: string): FlatItem<string> => ({
	kind: 'row',
	id,
	row: id,
	depth,
	parentId,
	groupKey,
	expandable: false,
	expanded: false,
	position: 1,
	siblingCount: 1
});

const group = (key: string, collapsed = false): FlatItem<string> => ({
	kind: 'group',
	id: `group:${key}`,
	key,
	label: key,
	tone: 'neutral',
	count: 0,
	total: undefined,
	collapsed,
	rowIds: [],
	position: 1,
	siblingCount: 1
});

// a, a.1, a.2 (children of a), b
const tree = [row('a'), row('a.1', 1, 'a'), row('a.2', 1, 'a'), row('b')];

const drop = (items: FlatItem<string>[], y: number, moving: Set<string>, nest = true) =>
	resolveDrop({ items, y, rowHeight: H, moving, nest, draggedParentIds: [undefined] });

describe('inNestZone', () => {
	it('nests only in the middle half of a 40px row; the edges still reorder', () => {
		expect(inNestZone(100, 40, 120)).toBe(true);
		expect(inNestZone(100, 40, 111)).toBe(true);
		expect(inNestZone(100, 40, 129)).toBe(true);
		expect(inNestZone(100, 40, 105)).toBe(false);
		expect(inNestZone(100, 40, 110)).toBe(false);
		expect(inNestZone(100, 40, 135)).toBe(false);
	});
});

describe('listMovingIds', () => {
	it('takes the dragged rows and every row drawn under them', () => {
		expect([...listMovingIds(tree, ['a'])]).toEqual(['a', 'a.1', 'a.2']);
		expect([...listMovingIds(tree, ['a.1'])]).toEqual(['a.1']);
	});
});

describe('resolveSlot', () => {
	it('goes before the row under the border, so a border under an open parent is its first child', () => {
		expect(resolveSlot(tree, 1)).toEqual({
			target: { parentId: 'a', groupKey: undefined, beforeId: 'a.1' },
			depth: 1
		});
	});

	it('goes after the last row when nothing follows', () => {
		expect(resolveSlot(tree, 4)?.target).toEqual({
			parentId: null,
			groupKey: undefined,
			afterId: 'b'
		});
	});

	it('skips moving rows, like the old dropLineIndex', () => {
		// a and its children move: the border under a.2 is "before b".
		expect(resolveSlot(tree, 3, listMovingIds(tree, ['a']))?.target).toEqual({
			parentId: null,
			groupKey: undefined,
			beforeId: 'b'
		});
	});

	it('stays in a group: the end of one group, an empty group, nothing above the first header', () => {
		const items = [group('todo'), row('x', 0, undefined, 'todo'), group('doing'), group('done')];
		expect(resolveSlot(items, 2)?.target).toMatchObject({ afterId: 'x', groupKey: 'todo' });
		expect(resolveSlot(items, 3)?.target).toEqual({ parentId: null, groupKey: 'doing' });
		expect(resolveSlot(items, 0)).toBeUndefined();
	});

	it('an empty ungrouped table takes a top-level row', () => {
		expect(resolveSlot([], 0)?.target).toEqual({ parentId: null });
	});
});

describe('resolveDrop', () => {
	it('the middle of a row nests; its top and bottom quarters draw a line', () => {
		const moving = listMovingIds(tree, ['b']);
		expect(drop(tree, 2 * H + 20, moving)).toEqual({
			kind: 'nest',
			index: 2,
			target: { parentId: 'a.2', groupKey: undefined }
		});
		expect(drop(tree, 2 * H + 5, moving)).toMatchObject({ kind: 'line', lineIndex: 2 });
		expect(drop(tree, 2 * H + 35, moving)).toMatchObject({ kind: 'line', lineIndex: 3 });
	});

	it('never nests into a moving row (its own subtree) or with tree rows off', () => {
		const moving = listMovingIds(tree, ['a']);
		expect(drop(tree, H + 20, moving)?.kind).toBe('line');
		expect(drop(tree, 3 * H + 20, listMovingIds(tree, ['a.1']), false)?.kind).toBe('line');
	});

	it('does not nest a row into the parent it already has', () => {
		const result = resolveDrop({
			items: tree,
			y: 20,
			rowHeight: H,
			moving: listMovingIds(tree, ['a.2']),
			nest: true,
			draggedParentIds: ['a']
		});
		expect(result?.kind).toBe('line');
	});

	it('reports the target group when the line is in another group', () => {
		const items = [
			group('todo'),
			row('x', 0, undefined, 'todo'),
			group('done'),
			row('y', 0, undefined, 'done')
		];
		expect(drop(items, 3 * H + 2, listMovingIds(items, ['x']))).toMatchObject({
			kind: 'line',
			target: { parentId: null, groupKey: 'done', beforeId: 'y' }
		});
	});
});

describe('resolveKeyboardMove', () => {
	it('swaps with the previous or next sibling, skipping their children', () => {
		expect(resolveKeyboardMove(tree, 3, 'up')).toEqual({
			parentId: null,
			groupKey: undefined,
			beforeId: 'a'
		});
		expect(resolveKeyboardMove(tree, 0, 'down')).toEqual({
			parentId: null,
			groupKey: undefined,
			afterId: 'b'
		});
	});

	it('stops at the first child and at a group header', () => {
		expect(resolveKeyboardMove(tree, 1, 'up')).toBeUndefined();
		expect(resolveKeyboardMove([group('g'), row('x', 0, undefined, 'g')], 1, 'up')).toBeUndefined();
	});
});

describe('pickDraggedIds', () => {
	const parentOf = new Map([
		['a.1', 'a'],
		['a.2', 'a']
	]);

	it('drags an unchecked row alone', () => {
		expect(pickDraggedIds(tree, 'b', ['a', 'a.1'], parentOf)).toEqual(['b']);
	});

	it('drags every checked row in display order, leaving out rows inside a checked parent', () => {
		expect(pickDraggedIds(tree, 'b', ['b', 'a.1', 'a', 'a.2'], parentOf)).toEqual(['a', 'b']);
		expect(pickDraggedIds(tree, 'b', ['b', 'a.2'], parentOf)).toEqual(['a.2', 'b']);
	});
});
