import { describe, expect, it } from 'vitest';
import { collectTree, flattenRows, type FlatItem, type FlattenInput } from './flattenRows.ts';

interface Node {
	id: string;
	status: string;
	children?: Node[];
}

const tree: Node[] = [
	{
		id: 'a',
		status: 'todo',
		children: [
			{ id: 'a1', status: 'x' },
			{ id: 'a2', status: 'x' }
		]
	},
	{ id: 'b', status: 'done' },
	{ id: 'c', status: 'todo', children: undefined }
];

function build(overrides: Partial<FlattenInput<Node>> = {}, order?: string[]) {
	const index = collectTree(
		tree,
		(row) => row.id,
		(row) => row.children
	);
	const byId = new Map(index.all.map((row) => [row.id, row]));
	return flattenRows<Node>({
		sorted: order ? order.map((id) => byId.get(id) as Node) : index.all,
		getRowId: (row) => row.id,
		parentOf: index.parentOf,
		hasChildren: (row) => row.id === 'a' || row.id === 'c',
		expandedIds: new Set(),
		loadingIds: new Set(),
		collapsedGroupKeys: new Set(),
		...overrides
	});
}

const ids = (items: FlatItem<Node>[]) => items.map((item) => item.id);

describe('collectTree', () => {
	it('lists loaded descendants depth first and records their parents', () => {
		const index = collectTree(
			tree,
			(row) => row.id,
			(row) => row.children
		);
		expect(index.all.map((row) => row.id)).toEqual(['a', 'a1', 'a2', 'b', 'c']);
		expect(index.parentOf.get('a2')).toBe('a');
		expect(index.parentOf.has('a')).toBe(false);
	});
});

describe('flattenRows', () => {
	it('hides children until their parent is expanded', () => {
		expect(ids(build())).toEqual(['a', 'b', 'c']);
		expect(ids(build({ expandedIds: new Set(['a']) }))).toEqual(['a', 'a1', 'a2', 'b', 'c']);
	});

	it('keeps the sorted order among siblings and children under their parent', () => {
		const items = build({ expandedIds: new Set(['a']) }, ['b', 'a2', 'c', 'a1', 'a']);
		expect(ids(items)).toEqual(['b', 'c', 'a', 'a2', 'a1']);
		const child = items[3];
		expect(child.kind === 'row' && [child.depth, child.position, child.siblingCount]).toEqual([
			1, 1, 2
		]);
	});

	it('shows a loading item under an expanded row that is loading', () => {
		const items = build({ expandedIds: new Set(['c']), loadingIds: new Set(['c']) });
		expect(ids(items)).toEqual(['a', 'b', 'c', 'loading:c']);
	});

	it('groups top-level rows in the given order, with counts and subtree ids', () => {
		const items = build({
			groupBy: (row) => ({ key: row.status, label: row.status.toUpperCase() }),
			groupOrder: ['done', 'todo'],
			groupTotals: { todo: 9 },
			expandedIds: new Set(['a'])
		});
		expect(ids(items)).toEqual(['group:done', 'b', 'group:todo', 'a', 'a1', 'a2', 'c']);
		const todo = items[2];
		expect(todo.kind === 'group' && [todo.label, todo.count, todo.total, todo.rowIds]).toEqual([
			'TODO',
			2,
			9,
			['a', 'a1', 'a2', 'c']
		]);
	});

	it('leaves filter context rows out of what a group checkbox selects', () => {
		const items = build({
			groupBy: (row) => ({ key: row.status, label: row.status }),
			expandedIds: new Set(['a']),
			contextIds: new Set(['a'])
		});
		const todo = items.find((item) => item.kind === 'group' && item.key === 'todo');
		expect(todo?.kind === 'group' && todo.rowIds).toEqual(['a1', 'a2', 'c']);
	});

	it('drops the rows of a collapsed group but keeps its header', () => {
		const items = build({
			groupBy: (row) => ({ key: row.status, label: row.status }),
			collapsedGroupKeys: new Set(['todo'])
		});
		expect(ids(items)).toEqual(['group:todo', 'group:done', 'b']);
	});

	it('tags every row with its top-level group, children included', () => {
		const items = build({
			groupBy: (row) => ({ key: row.status, label: row.status }),
			expandedIds: new Set(['a'])
		});
		const keys = items.flatMap((item) =>
			item.kind === 'row' ? [`${item.id}:${item.groupKey}`] : []
		);
		expect(keys).toEqual(['a:todo', 'a1:todo', 'a2:todo', 'c:todo', 'b:done']);
	});

	it('shows listed groups without rows only when asked, named by their entry', () => {
		const groupBy = (row: Node) => ({ key: row.status, label: row.status });
		const groupOrder = ['todo', { key: 'doing', label: 'In progress' }, 'done'];
		const hidden = build({ groupBy, groupOrder });
		expect(hidden.filter((item) => item.kind === 'group').map((item) => item.id)).toEqual([
			'group:todo',
			'group:done'
		]);
		const shown = build({ groupBy, groupOrder, showEmptyGroups: true });
		const doing = shown.find((item) => item.id === 'group:doing');
		expect(doing).toMatchObject({ label: 'In progress', count: 0, rowIds: [], position: 2 });
	});

	it('puts rows without a group key into one "(None)" group, last, keeping tones', () => {
		const items = build({
			groupBy: (row) =>
				row.id === 'b'
					? { key: row.status, label: row.status, tone: 'success' }
					: { key: row.id === 'c' ? (null as unknown as string) : '', label: '' },
			noneLabel: '(None)'
		});
		const groups = items.filter((item) => item.kind === 'group');
		expect(groups.map((group) => [group.id, group.label, group.tone, group.count])).toEqual([
			['group:done', 'done', 'success', 1],
			['group:', '(None)', 'neutral', 2]
		]);
	});

	it('keeps the "(None)" group where groupOrder places it', () => {
		const groupBy = (row: { id: string; status: string }) =>
			row.id === 'a' ? { key: '', label: '' } : { key: row.status, label: row.status };
		const keys = (groupOrder?: string[]) =>
			build({ groupBy, groupOrder, noneLabel: '(None)' })
				.filter((item) => item.kind === 'group')
				.map((item) => item.id);
		expect(keys().at(-1)).toBe('group:');
		expect(keys(['']).at(0)).toBe('group:');
	});
});
