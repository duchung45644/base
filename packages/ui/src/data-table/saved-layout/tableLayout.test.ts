import { describe, expect, it } from 'vitest';
import type { DataColumn } from '../dataTable.types.ts';
import { buildDefaultLayout, mergeLayout, TABLE_LAYOUT_VERSION } from './tableLayout.ts';

type Row = Record<string, unknown>;
const column = (id: string, extra: Partial<DataColumn<Row>> = {}): DataColumn<Row> => ({
	id,
	header: id,
	...extra
});
const columns = [
	column('title', { defaultPinned: true, hideable: false, sortable: true }),
	column('status', { minSize: 80, maxSize: 200 }),
	column('owner', { defaultHidden: true }),
	column('due', { sortable: true })
];
const saved = {
	version: TABLE_LAYOUT_VERSION,
	columnIds: ['title', 'status', 'owner', 'due', 'gone'],
	columnOrder: ['due', 'gone', 'title', 'status', 'owner'],
	columnSizes: { status: 999, gone: 50, due: 'wide' },
	hiddenColumnIds: ['gone', 'title'],
	pinnedColumnIds: ['title'],
	sorting: [
		{ columnId: 'due', descending: true },
		{ columnId: 'status', descending: false }
	]
};

describe('buildDefaultLayout', () => {
	it('takes hidden and pinned columns from the definitions', () => {
		expect(buildDefaultLayout(columns)).toEqual({
			version: TABLE_LAYOUT_VERSION,
			columnIds: ['title', 'status', 'owner', 'due'],
			columnOrder: [],
			columnSizes: {},
			hiddenColumnIds: ['owner'],
			pinnedColumnIds: ['title']
		});
	});
});

describe('mergeLayout', () => {
	it('drops unknown ids, clamps sizes and keeps only sortable rules', () => {
		const layout = mergeLayout(saved, columns);
		expect(layout.columnOrder).toEqual(['due', 'title', 'status', 'owner']);
		expect(layout.columnSizes).toEqual({ status: 200 });
		// 'title' may not be hidden; 'owner' was shown by the user, so it stays shown.
		expect(layout.hiddenColumnIds).toEqual([]);
		expect(layout.sorting).toEqual([{ columnId: 'due', descending: true }]);
	});

	it('puts a new column after the one it follows in the definitions, with its defaults', () => {
		const added = [
			...columns.slice(0, 2),
			column('points', { defaultHidden: true, defaultPinned: true }),
			...columns.slice(2)
		];
		const layout = mergeLayout(saved, added);
		expect(layout.columnOrder).toEqual(['due', 'title', 'status', 'points', 'owner']);
		expect(layout.hiddenColumnIds).toEqual(['points']);
		expect(layout.pinnedColumnIds).toEqual(['title', 'points']);
	});

	it('falls back to the defaults for nothing, junk or another version', () => {
		const defaults = buildDefaultLayout(columns);
		expect(mergeLayout(undefined, columns)).toEqual(defaults);
		expect(mergeLayout('junk', columns)).toEqual(defaults);
		expect(mergeLayout({ ...saved, version: 0 }, columns)).toEqual(defaults);
	});

	it('keeps an empty order empty: definition order', () => {
		expect(mergeLayout({ ...saved, columnOrder: [] }, columns).columnOrder).toEqual([]);
	});
});
