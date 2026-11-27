import { describe, expect, it } from 'vitest';
import type { FlatItem } from '../body/flattenRows.ts';
import { findVisibleOwner, resolveTreeKey } from './treeKeys.ts';

const row = (
	id: string,
	parentId: string | undefined,
	expandable = false,
	expanded = false
): FlatItem<string> => ({
	kind: 'row',
	id,
	row: id,
	depth: parentId ? 1 : 0,
	parentId,
	groupKey: undefined,
	expandable,
	expanded,
	position: 1,
	siblingCount: 1
});
const group = (key: string, collapsed: boolean, rowIds: string[] = []): FlatItem<string> => ({
	kind: 'group',
	id: `group:${key}`,
	key,
	label: key,
	tone: 'neutral',
	count: 1,
	total: undefined,
	collapsed,
	rowIds,
	position: 1,
	siblingCount: 1
});

describe('resolveTreeKey', () => {
	const items: FlatItem<string>[] = [
		group('todo', false),
		row('a', undefined, true, true),
		row('a1', 'a'),
		row('b', undefined, true, false),
		group('done', true)
	];

	it('ArrowRight opens a closed row, else goes into the cells (open row or leaf)', () => {
		expect(resolveTreeKey(items, 3, 'expand')).toEqual({ kind: 'expandRow', id: 'b' });
		expect(resolveTreeKey(items, 1, 'expand')).toEqual({ kind: 'enterCells' });
		expect(resolveTreeKey(items, 2, 'expand')).toEqual({ kind: 'enterCells' });
	});

	it('ArrowLeft closes an open row, else steps to the parent or the group header', () => {
		expect(resolveTreeKey(items, 1, 'collapse')).toEqual({ kind: 'collapseRow', id: 'a' });
		expect(resolveTreeKey(items, 2, 'collapse')).toEqual({ kind: 'move', to: 1 });
		expect(resolveTreeKey(items, 3, 'collapse')).toEqual({ kind: 'move', to: 0 });
	});

	it('toggles group headers', () => {
		expect(resolveTreeKey(items, 4, 'expand')).toEqual({ kind: 'toggleGroup', key: 'done' });
		expect(resolveTreeKey(items, 0, 'collapse')).toEqual({ kind: 'toggleGroup', key: 'todo' });
		expect(resolveTreeKey(items, 0, 'expand')).toEqual({ kind: 'move', to: 1 });
		expect(resolveTreeKey(items, 4, 'collapse')).toEqual({ kind: 'none' });
	});
});

describe('findVisibleOwner', () => {
	const parentOf = new Map([
		['c1', 'p'],
		['g1', 'c1']
	]);

	it('returns the item itself when it is visible', () => {
		expect(findVisibleOwner([row('p', undefined), row('c1', 'p')], 'c1', parentOf)).toBe(1);
	});

	it('steps to the nearest visible ancestor when a collapse hid the item', () => {
		const items = [row('p', undefined, true, false), row('q', undefined)];
		expect(findVisibleOwner(items, 'g1', parentOf)).toBe(0);
	});

	it('steps to the group header when the whole group is collapsed', () => {
		const items = [group('a', true, ['p', 'c1']), group('b', false, ['q']), row('q', undefined)];
		expect(findVisibleOwner(items, 'c1', parentOf)).toBe(0);
	});

	it('maps a finished loading placeholder to its row', () => {
		expect(findVisibleOwner([row('p', undefined)], 'loading:p', parentOf)).toBe(0);
	});

	it('returns -1 for a row that is gone', () => {
		expect(findVisibleOwner([row('q', undefined)], 'zz', parentOf)).toBe(-1);
	});
});
