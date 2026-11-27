import { describe, expect, it } from 'vitest';
import type { FlatItem } from '../body/flattenRows.ts';
import { INPUT_ITEM_ID, withCreateItems, type InputPlace } from './inlineItems.ts';

const row = (id: string, depth = 0, groupKey?: string): FlatItem<string> => ({
	kind: 'row',
	id,
	row: id,
	depth,
	parentId: depth > 0 ? 'a' : undefined,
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

const ids = (items: FlatItem<string>[]) => items.map((item) => item.id);

const place = (beforeItemId: string | undefined): InputPlace => ({
	target: { parentId: 'a' },
	beforeItemId,
	depth: 1
});

describe('withCreateItems', () => {
	it('adds nothing when the table cannot create', () => {
		expect(withCreateItems([], false, undefined)).toEqual([]);
	});

	it('puts "Add row" in an empty table and under every empty open group', () => {
		expect(ids(withCreateItems([], true, undefined))).toEqual(['add:']);
		const items = [group('todo'), row('x', 0, 'todo'), group('doing'), group('done', true)];
		expect(ids(withCreateItems(items, true, undefined))).toEqual([
			'group:todo',
			'x',
			'group:doing',
			'add:doing',
			'group:done'
		]);
	});

	it('draws the input above the item after its spot, or at the end', () => {
		const items = [row('a'), row('a.1', 1), row('b')];
		expect(ids(withCreateItems(items, true, place('b')))).toEqual(['a', 'a.1', INPUT_ITEM_ID, 'b']);
		expect(ids(withCreateItems(items, true, place(undefined)))).toEqual([
			'a',
			'a.1',
			'b',
			INPUT_ITEM_ID
		]);
		expect(ids(withCreateItems(items, true, place('gone')))).toEqual([
			'a',
			'a.1',
			'b',
			INPUT_ITEM_ID
		]);
	});

	it('the input replaces the "Add row" of the group it opened in', () => {
		const items = [group('doing')];
		const open: InputPlace = {
			target: { parentId: null, groupKey: 'doing' },
			beforeItemId: undefined,
			depth: 0
		};
		expect(ids(withCreateItems(items, true, open))).toEqual(['group:doing', INPUT_ITEM_ID]);
	});
});
