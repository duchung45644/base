// What a key does in the table body. Pure, so every rule is unit-tested without a browser.

export type TableKeyAction =
	| { kind: 'move'; to: number }
	| { kind: 'extend'; to: number }
	| { kind: 'toggle' }
	| { kind: 'open' }
	| { kind: 'selectAll' }
	| { kind: 'clearSelection' }
	| { kind: 'expand' }
	| { kind: 'collapse' }
	/** Alt+ArrowUp/Down: move the active row among its siblings. */
	| { kind: 'moveRow'; direction: 'up' | 'down' }
	/** Shift+Enter: add a row (on a group header, at the end of that group). */
	| { kind: 'add' }
	/** F2: edit the active cell. */
	| { kind: 'edit' }
	| { kind: 'none' };

export interface KeyInput {
	key: string;
	shiftKey: boolean;
	ctrlKey: boolean;
	metaKey: boolean;
	altKey?: boolean;
}

/** One page of rows for PageUp/PageDown; the viewport shows about this many. */
const PAGE_ROWS = 10;

export function mapTableKey(event: KeyInput, active: number, rowCount: number): TableKeyAction {
	if (rowCount === 0) return { kind: 'none' };
	const last = rowCount - 1;
	const clamp = (index: number) => Math.min(last, Math.max(0, index));
	const step = (to: number): TableKeyAction =>
		event.shiftKey ? { kind: 'extend', to: clamp(to) } : { kind: 'move', to: clamp(to) };

	if (event.altKey && (event.key === 'ArrowUp' || event.key === 'ArrowDown'))
		return { kind: 'moveRow', direction: event.key === 'ArrowUp' ? 'up' : 'down' };
	switch (event.key) {
		case 'ArrowDown':
			return step(active + 1);
		case 'ArrowUp':
			return step(active - 1);
		case 'PageDown':
			return step(active + PAGE_ROWS);
		case 'PageUp':
			return step(active - PAGE_ROWS);
		case 'Home':
			return step(0);
		case 'End':
			return step(last);
		case 'ArrowRight':
			return { kind: 'expand' };
		case 'ArrowLeft':
			return { kind: 'collapse' };
		case ' ':
			return { kind: 'toggle' };
		case 'Enter':
			return event.shiftKey ? { kind: 'add' } : { kind: 'open' };
		case 'F2':
			return { kind: 'edit' };
		case 'Escape':
			return { kind: 'clearSelection' };
		case 'a':
		case 'A':
			return event.ctrlKey || event.metaKey ? { kind: 'selectAll' } : { kind: 'none' };
		default:
			return { kind: 'none' };
	}
}
