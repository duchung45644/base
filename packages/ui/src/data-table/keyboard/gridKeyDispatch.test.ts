import { describe, expect, it } from 'vitest';
import type { FlatItem } from '../body/flattenRows.ts';
import { dispatchGridKey, type GridKeyContext } from './gridKeyDispatch.ts';
import { INPUT_ITEM_ID } from '../inline-add/inlineItems.ts';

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
			columnIds: [],
			activeColumnId: undefined,
			setActiveColumn: noop,
			focusInput: () => focused++
		};
		const event = { key: 'Enter', preventDefault: noop } as unknown as KeyboardEvent;
		dispatchGridKey(event, context);
		expect(focused).toBe(1);
	});
});

describe('dispatchGridKey on a group header', () => {
	const noop = () => {};
	const items = [
		{ kind: 'group', id: 'group:todo', key: 'todo', rowIds: [] }
	] as unknown as FlatItem<never>[];
	const context = (openAdd?: (key: string | undefined) => void): GridKeyContext<never> => ({
		items,
		activeIndex: 0,
		anchorIndex: 0,
		treeMode: false,
		grouped: true,
		selectable: false,
		selectedIds: [],
		visibleRowIds: [],
		setSelectedIds: noop,
		moveTo: noop,
		toggleRowSelected: noop,
		openRow: noop,
		expandRow: noop,
		collapseRow: noop,
		toggleGroup: noop,
		columnIds: [],
		activeColumnId: undefined,
		setActiveColumn: noop,
		openAdd
	});

	it('opens the add input for that group on Shift+Enter', () => {
		const added: (string | undefined)[] = [];
		const event = {
			key: 'Enter',
			shiftKey: true,
			preventDefault: noop
		} as unknown as KeyboardEvent;
		dispatchGridKey(
			event,
			context((key) => added.push(key))
		);
		expect(added).toEqual(['todo']);
	});

	it('leaves Shift+Enter alone when rows cannot be added', () => {
		let prevented = false;
		const event = {
			key: 'Enter',
			shiftKey: true,
			preventDefault: () => (prevented = true)
		} as unknown as KeyboardEvent;
		dispatchGridKey(event, context());
		expect(prevented).toBe(false);
	});
});

describe('dispatchGridKey on cells', () => {
	const noop = () => {};
	const items = [
		{ kind: 'row', id: 'a', row: {}, expandable: false, expanded: false }
	] as unknown as FlatItem<object>[];
	const press = (key: string) => ({ key, preventDefault: noop }) as unknown as KeyboardEvent;
	const run = (key: string, activeColumnId: string | undefined, editable: boolean) => {
		const log: string[] = [];
		dispatchGridKey(press(key), {
			items,
			activeIndex: 0,
			anchorIndex: 0,
			treeMode: false,
			grouped: false,
			selectable: false,
			selectedIds: [],
			visibleRowIds: [],
			setSelectedIds: noop,
			moveTo: noop,
			toggleRowSelected: noop,
			openRow: (id) => log.push(`open ${id}`),
			expandRow: noop,
			collapseRow: noop,
			toggleGroup: noop,
			columnIds: ['title', 'due'],
			activeColumnId,
			setActiveColumn: (id) => log.push(`cell ${id}`),
			startEdit: (id, column) => editable && log.push(`edit ${id} ${column}`) > 0
		});
		return log;
	};

	it('ignores keys pressed on a header control', () => {
		const log: string[] = [];
		const fromHeader = {
			key: 'Enter',
			target: { closest: (selector: string) => selector === '[role=columnheader]' },
			preventDefault: () => log.push('prevented')
		} as unknown as KeyboardEvent;
		dispatchGridKey(fromHeader, {
			items,
			activeIndex: 0,
			anchorIndex: 0,
			treeMode: false,
			grouped: false,
			selectable: true,
			selectedIds: [],
			visibleRowIds: ['a'],
			setSelectedIds: noop,
			moveTo: noop,
			toggleRowSelected: noop,
			openRow: (id) => log.push(`open ${id}`),
			expandRow: noop,
			collapseRow: noop,
			toggleGroup: noop,
			columnIds: [],
			activeColumnId: undefined,
			setActiveColumn: noop
		});
		expect(log).toEqual([]);
	});

	it('ArrowRight on a flat row goes into its first cell, ArrowLeft comes back', () => {
		expect(run('ArrowRight', undefined, false)).toEqual(['cell title']);
		expect(run('ArrowRight', 'title', false)).toEqual(['cell due']);
		expect(run('ArrowLeft', 'title', false)).toEqual(['cell undefined']);
	});

	it('Enter and F2 edit an editable cell; Enter on a read-only cell opens the row', () => {
		expect(run('Enter', 'title', true)).toEqual(['edit a title']);
		expect(run('F2', 'due', true)).toEqual(['edit a due']);
		expect(run('Enter', 'title', false)).toEqual(['open a']);
		expect(run('F2', 'title', false)).toEqual([]);
		expect(run('Enter', undefined, true)).toEqual(['open a']);
	});
});
