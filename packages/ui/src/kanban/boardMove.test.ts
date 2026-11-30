import { describe, expect, it } from 'vitest';
import { buildBoardMove, buildKeyboardMove, type BoardCard } from './boardMove.ts';

const cards: BoardCard[] = [
	{ id: 'a', column: 'todo' },
	{ id: 'b', column: 'todo' },
	{ id: 'c', column: 'todo' },
	{ id: 'd', column: 'doing' },
	{ id: 'e', column: 'doing' }
];
const columns = ['todo', 'doing', 'done'];

describe('buildBoardMove', () => {
	it('moves a card to the top of another column', () => {
		expect(buildBoardMove(cards, 'a', 'doing', 0)).toEqual({ column: 'doing', afterId: null });
	});

	it('moves a card to the middle of another column', () => {
		expect(buildBoardMove(cards, 'a', 'doing', 1)).toEqual({ column: 'doing', afterId: 'd' });
	});

	it('moves a card to the end of another column', () => {
		expect(buildBoardMove(cards, 'a', 'doing', 2)).toEqual({ column: 'doing', afterId: 'e' });
	});

	it('moves within the same column down, skipping the card itself', () => {
		// [a,b,c] without a -> [b,c]; index 1 means after b
		expect(buildBoardMove(cards, 'a', 'todo', 1)).toEqual({ column: 'todo', afterId: 'b' });
	});

	it('moves within the same column up, skipping the card itself', () => {
		// [a,b,c] without c -> [a,b]; index 1 means after a
		expect(buildBoardMove(cards, 'c', 'todo', 1)).toEqual({ column: 'todo', afterId: 'a' });
	});

	it('clamps an index past the end to the last position', () => {
		expect(buildBoardMove(cards, 'a', 'done', 99)).toEqual({ column: 'done', afterId: null });
	});
});

describe('buildKeyboardMove', () => {
	it('moves to the neighbour column at its end', () => {
		expect(buildKeyboardMove(cards, columns, 'a', 'ArrowRight')).toEqual({
			column: 'doing',
			afterId: 'e'
		});
	});

	it('moves left to the neighbour column at its end', () => {
		expect(buildKeyboardMove(cards, columns, 'd', 'ArrowLeft')).toEqual({
			column: 'todo',
			afterId: 'c'
		});
	});

	it('returns null at the left edge', () => {
		expect(buildKeyboardMove(cards, columns, 'a', 'ArrowLeft')).toBeNull();
	});

	it('returns null at the right edge', () => {
		expect(buildKeyboardMove(cards, columns, 'd', 'ArrowRight')).toEqual({
			column: 'done',
			afterId: null
		});
		expect(buildKeyboardMove(cards, [...columns], 'd', 'ArrowRight')).toEqual({
			column: 'done',
			afterId: null
		});
	});

	it('moves down one place within the column', () => {
		expect(buildKeyboardMove(cards, columns, 'a', 'ArrowDown')).toEqual({
			column: 'todo',
			afterId: 'b'
		});
		expect(buildKeyboardMove(cards, columns, 'b', 'ArrowDown')).toEqual({
			column: 'todo',
			afterId: 'c'
		});
	});

	it('moves up one place within the column', () => {
		expect(buildKeyboardMove(cards, columns, 'c', 'ArrowUp')).toEqual({
			column: 'todo',
			afterId: 'a'
		});
		expect(buildKeyboardMove(cards, columns, 'b', 'ArrowUp')).toEqual({
			column: 'todo',
			afterId: null
		});
	});

	it('returns null at vertical edges', () => {
		expect(buildKeyboardMove(cards, columns, 'a', 'ArrowUp')).toBeNull();
		expect(buildKeyboardMove(cards, columns, 'c', 'ArrowDown')).toBeNull();
	});

	it('returns null for an unknown card', () => {
		expect(buildKeyboardMove(cards, columns, 'missing', 'ArrowDown')).toBeNull();
	});
});
