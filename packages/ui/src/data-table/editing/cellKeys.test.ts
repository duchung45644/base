import { describe, expect, it } from 'vitest';
import { findEditableCell, resolveCellKey } from './cellKeys.ts';
import type { FlatItem } from '../body/flattenRows.ts';

const columns = ['title', 'status', 'due'];

describe('resolveCellKey', () => {
	it('leaves the whole row to the tree rules', () => {
		expect(resolveCellKey(columns, undefined, 'expand')).toEqual({ kind: 'row' });
		expect(resolveCellKey(columns, 'hidden', 'collapse')).toEqual({ kind: 'row' });
	});

	it('steps between cells and stops at the last one', () => {
		expect(resolveCellKey(columns, 'title', 'expand')).toEqual({
			kind: 'cell',
			columnId: 'status'
		});
		expect(resolveCellKey(columns, 'due', 'expand')).toEqual({ kind: 'none' });
		expect(resolveCellKey(columns, 'due', 'collapse')).toEqual({
			kind: 'cell',
			columnId: 'status'
		});
	});

	it('goes back to the whole row from the first cell', () => {
		expect(resolveCellKey(columns, 'title', 'collapse')).toEqual({
			kind: 'cell',
			columnId: undefined
		});
	});
});

describe('findEditableCell', () => {
	const row = (id: string) => ({ kind: 'row', id, row: { id } });
	const items = [
		row('a'),
		{ kind: 'group', id: 'group:x' },
		row('b'),
		row('c')
	] as unknown as FlatItem<{ id: string }>[];
	// Row b is read-only; due is never editable.
	const editable = (r: { id: string }, columnId: string) => r.id !== 'b' && columnId !== 'due';

	it('moves along the row, then to the next row that has an editable cell', () => {
		const from = { index: 0, columnId: 'title' };
		expect(findEditableCell(items, columns, from, 1, editable)).toEqual({
			index: 0,
			columnId: 'status'
		});
		const fromStatus = { index: 0, columnId: 'status' };
		expect(findEditableCell(items, columns, fromStatus, 1, editable)).toEqual({
			index: 3,
			columnId: 'title'
		});
	});

	it('moves backwards with step -1 and returns undefined past the ends', () => {
		const from = { index: 3, columnId: 'title' };
		expect(findEditableCell(items, columns, from, -1, editable)).toEqual({
			index: 0,
			columnId: 'status'
		});
		expect(findEditableCell(items, columns, { index: 3, columnId: 'status' }, 1, editable)).toBe(
			undefined
		);
	});
});
