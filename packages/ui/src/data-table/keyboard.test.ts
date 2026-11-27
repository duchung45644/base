import { describe, expect, it } from 'vitest';
import { mapTableKey } from './keyboard.ts';

const key = (
	k: string,
	mods: Partial<{ shiftKey: boolean; ctrlKey: boolean; metaKey: boolean; altKey: boolean }> = {}
) => ({
	key: k,
	shiftKey: false,
	ctrlKey: false,
	metaKey: false,
	...mods
});

describe('mapTableKey', () => {
	it('moves with arrows, pages and Home/End, clamped to the rows', () => {
		expect(mapTableKey(key('ArrowDown'), 0, 5)).toEqual({ kind: 'move', to: 1 });
		expect(mapTableKey(key('ArrowDown'), 4, 5)).toEqual({ kind: 'move', to: 4 });
		expect(mapTableKey(key('ArrowUp'), 0, 5)).toEqual({ kind: 'move', to: 0 });
		expect(mapTableKey(key('PageDown'), 0, 50)).toEqual({ kind: 'move', to: 10 });
		expect(mapTableKey(key('End'), 2, 5)).toEqual({ kind: 'move', to: 4 });
		expect(mapTableKey(key('Home'), 3, 5)).toEqual({ kind: 'move', to: 0 });
	});

	it('extends the selection when Shift is held', () => {
		expect(mapTableKey(key('ArrowDown', { shiftKey: true }), 1, 5)).toEqual({
			kind: 'extend',
			to: 2
		});
	});

	it('toggles, opens, selects all and clears', () => {
		expect(mapTableKey(key(' '), 0, 5)).toEqual({ kind: 'toggle' });
		expect(mapTableKey(key('Enter'), 0, 5)).toEqual({ kind: 'open' });
		expect(mapTableKey(key('a', { ctrlKey: true }), 0, 5)).toEqual({ kind: 'selectAll' });
		expect(mapTableKey(key('a', { metaKey: true }), 0, 5)).toEqual({ kind: 'selectAll' });
		expect(mapTableKey(key('a'), 0, 5)).toEqual({ kind: 'none' });
		expect(mapTableKey(key('Escape'), 0, 5)).toEqual({ kind: 'clearSelection' });
	});

	it('does nothing in an empty table', () => {
		expect(mapTableKey(key('ArrowDown'), 0, 0)).toEqual({ kind: 'none' });
	});
	it('maps F2 to edit', () => {
		expect(mapTableKey(key('F2'), 0, 5)).toEqual({ kind: 'edit' });
	});

	it('maps ArrowRight and ArrowLeft to expand and collapse', () => {
		expect(mapTableKey(key('ArrowRight'), 0, 5)).toEqual({ kind: 'expand' });
		expect(mapTableKey(key('ArrowLeft'), 0, 5)).toEqual({ kind: 'collapse' });
	});

	it('Alt+ArrowUp/Down moves the row instead of the focus', () => {
		expect(mapTableKey(key('ArrowUp', { altKey: true }), 2, 5)).toEqual({
			kind: 'moveRow',
			direction: 'up'
		});
		expect(mapTableKey(key('ArrowDown', { altKey: true }), 2, 5)).toEqual({
			kind: 'moveRow',
			direction: 'down'
		});
	});
});
