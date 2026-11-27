// Reordering columns by dragging a header (pointer events: mouse, pen and touch). The press only
// becomes a drag once the pointer has moved a few pixels, so a plain click still sorts. A line
// shows where the column lands; Esc cancels. Pinned columns never move and are never crossed.
import { gapPlace, type ColumnPlace } from './columnOrder.ts';

/** Distance the pointer must travel before a press on a header becomes a drag. */
const DRAG_THRESHOLD_PX = 5;

export interface ColumnDragInputs {
	headerRow: () => HTMLElement | undefined;
	movableIds: () => string[];
	onplace: (id: string, place: ColumnPlace) => void;
}

export class ColumnDrag {
	/** The column being dragged; undefined = no drag. */
	draggingId = $state<string | undefined>();
	/** x of the drop line in the header row, px. */
	lineX = $state<number | undefined>();
	#gap: number | undefined;
	#press: { id: string; x: number } | undefined;
	/** Esc ended the drag; the pointer is still down and its click must not sort. */
	#cancelled = false;
	readonly #input: ColumnDragInputs;

	constructor(input: ColumnDragInputs) {
		this.#input = input;
	}

	start(event: PointerEvent, id: string): void {
		if (event.button !== 0 || !this.#input.movableIds().includes(id)) return;
		this.#press = { id, x: event.clientX };
		window.addEventListener('pointermove', this.#move);
		window.addEventListener('pointerup', this.#drop);
		window.addEventListener('pointercancel', this.#end);
		window.addEventListener('keydown', this.#key, true);
	}

	#cells(): DOMRect[] {
		const row = this.#input.headerRow();
		return this.#input.movableIds().flatMap((id) => {
			const cell = row?.querySelector(`[data-column-id="${CSS.escape(id)}"]`);
			return cell ? [cell.getBoundingClientRect()] : [];
		});
	}

	#move = (event: PointerEvent): void => {
		if (!this.#press || this.#cancelled) return;
		if (this.draggingId === undefined) {
			if (Math.abs(event.clientX - this.#press.x) < DRAG_THRESHOLD_PX) return;
			this.draggingId = this.#press.id;
		}
		const cells = this.#cells();
		const rowLeft = this.#input.headerRow()?.getBoundingClientRect().left ?? 0;
		const gap = cells.filter((rect) => rect.left + rect.width / 2 < event.clientX).length;
		this.#gap = gap;
		const edge = gap < cells.length ? cells[gap]?.left : cells[cells.length - 1]?.right;
		this.lineX = edge === undefined ? undefined : edge - rowLeft;
	};

	#drop = (): void => {
		const id = this.draggingId;
		const gap = this.#gap;
		const cancelled = this.#cancelled;
		this.#end();
		if (id === undefined && !cancelled) return;
		// The press ends in a click on the header: it must not also sort.
		const swallow = (event: MouseEvent) => event.stopPropagation();
		window.addEventListener('click', swallow, true);
		setTimeout(() => window.removeEventListener('click', swallow, true));
		if (id === undefined) return;
		const movable = this.#input.movableIds();
		const from = movable.indexOf(id);
		if (gap === undefined || gap === from || gap === from + 1) return;
		const place = gapPlace(movable, gap);
		if (place) this.#input.onplace(id, place);
	};

	#key = (event: KeyboardEvent): void => {
		if (event.key !== 'Escape' || this.draggingId === undefined) return;
		event.preventDefault();
		event.stopPropagation();
		this.#cancelled = true;
		this.draggingId = undefined;
		this.lineX = undefined;
	};

	#end = (): void => {
		this.#press = undefined;
		this.#cancelled = false;
		this.#gap = undefined;
		this.draggingId = undefined;
		this.lineX = undefined;
		window.removeEventListener('pointermove', this.#move);
		window.removeEventListener('pointerup', this.#drop);
		window.removeEventListener('pointercancel', this.#end);
		window.removeEventListener('keydown', this.#key, true);
	};
}
