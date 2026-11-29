// Where a kanban card lands after a drag or a keyboard move. Pure, so the rules are unit-tested
// without a browser; the board component only turns pointer/keys into these inputs.

export interface BoardCard {
	id: string;
	column: string;
}

/**
 * Where a card lands: target column and the id of the card it goes after (null = top).
 * Moving within the same column skips the card itself, so the index is read against the
 * column as it looks without that card.
 */
export function buildBoardMove(
	cards: readonly BoardCard[],
	cardId: string,
	column: string,
	index: number
): { column: string; afterId: string | null } {
	const columnCards = cards.filter((card) => card.column === column && card.id !== cardId);
	const clamped = Math.max(0, Math.min(index, columnCards.length));
	const before = columnCards[clamped - 1];
	return { column, afterId: before?.id ?? null };
}

/**
 * Keyboard move: Alt+ArrowLeft/Right to the neighbour column (end of it), Alt+ArrowUp/Down
 * one place within the column; null at an edge.
 */
export function buildKeyboardMove(
	cards: readonly BoardCard[],
	columns: readonly string[],
	cardId: string,
	key: 'ArrowLeft' | 'ArrowRight' | 'ArrowUp' | 'ArrowDown'
): { column: string; afterId: string | null } | null {
	const card = cards.find((entry) => entry.id === cardId);
	if (!card) return null;
	const columnIndex = columns.indexOf(card.column);
	if (columnIndex < 0) return null;

	if (key === 'ArrowLeft' || key === 'ArrowRight') {
		const nextColumn = columns[columnIndex + (key === 'ArrowRight' ? 1 : -1)];
		if (nextColumn === undefined) return null;
		const tail = lastInColumn(cards, nextColumn, cardId);
		return { column: nextColumn, afterId: tail?.id ?? null };
	}

	const columnCards = cards.filter((entry) => entry.column === card.column);
	const index = columnCards.findIndex((entry) => entry.id === cardId);
	if (index < 0) return null;
	const nextIndex = index + (key === 'ArrowDown' ? 1 : -1);
	if (nextIndex < 0 || nextIndex >= columnCards.length) return null;
	// Remove the card, then insert at nextIndex in the original column: the card before that
	// slot in the trimmed column is the afterId.
	const without = columnCards.filter((entry) => entry.id !== cardId);
	const before = without[nextIndex - 1];
	return { column: card.column, afterId: before?.id ?? null };
}

function lastInColumn(
	cards: readonly BoardCard[],
	column: string,
	skipId: string
): BoardCard | undefined {
	let last: BoardCard | undefined;
	for (const card of cards) {
		if (card.column === column && card.id !== skipId) last = card;
	}
	return last;
}
