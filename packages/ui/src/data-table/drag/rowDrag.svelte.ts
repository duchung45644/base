// Dragging rows of DataTable with pointer events (mouse, pen and touch alike). Not HTML5
// drag and drop: that fires no events while the page scrolls, so the virtual list could not
// scroll itself near its edges. The table never reorders data: a drop calls `onmove`.
import type { RowMove } from '../dataTable.types.ts';
import { listMovingIds, pickDraggedIds, resolveDrop, type DropResult } from './dropTarget.ts';
import type { FlatItem } from '../body/flattenRows.ts';
import { ROW_HEIGHT_PX } from '../body/layout.ts';

/** Movement before a press becomes a drag, so a click on the handle does nothing. */
const START_DISTANCE_PX = 4;
/** Band at the top and bottom of the scroll area that scrolls while dragging, and its speed. */
const EDGE_PX = 40;
const SCROLL_STEP_PX = 12;

export interface RowDragInput<TRow> {
	items: () => FlatItem<TRow>[];
	/** The element holding the rows: pointer y is measured from its top. */
	body: () => HTMLElement | undefined;
	scroller: () => HTMLElement | undefined;
	/** Tree rows on: dropping on the middle of a row nests. */
	nest: () => boolean;
	selectedIds: () => string[];
	parentOf: () => ReadonlyMap<string, string>;
	onmove: (move: RowMove) => void;
}

export class RowDrag<TRow> {
	/** Rows being dragged (empty when no drag is on). */
	draggedIds = $state<string[]>([]);
	drop = $state<DropResult | undefined>();
	readonly moving: Set<string> = $derived.by(() =>
		listMovingIds(this.#input.items(), this.draggedIds)
	);
	readonly #input: RowDragInput<TRow>;
	#pressed: { id: string; startY: number } | undefined;
	#clientY = 0;
	#frame = 0;

	constructor(input: RowDragInput<TRow>) {
		this.#input = input;
	}

	/** pointerdown on a row's handle. */
	start(event: PointerEvent, id: string): void {
		if (event.button !== 0) return;
		event.preventDefault();
		this.#pressed = { id, startY: event.clientY };
		window.addEventListener('pointermove', this.#onMove);
		window.addEventListener('pointerup', this.#onUp);
		window.addEventListener('pointercancel', this.#end);
		window.addEventListener('keydown', this.#onKey, true);
	}

	#onMove = (event: PointerEvent): void => {
		const pressed = this.#pressed;
		if (!pressed) return;
		this.#clientY = event.clientY;
		if (this.draggedIds.length === 0) {
			if (Math.abs(event.clientY - pressed.startY) < START_DISTANCE_PX) return;
			this.draggedIds = pickDraggedIds(
				this.#input.items(),
				pressed.id,
				this.#input.selectedIds(),
				this.#input.parentOf()
			);
			this.#frame = requestAnimationFrame(this.#autoScroll);
		}
		this.#update();
	};

	#onUp = (): void => {
		const drop = this.drop;
		const ids = this.draggedIds;
		this.#end();
		if (drop && ids.length > 0) this.#input.onmove({ ids, target: drop.target });
	};

	#onKey = (event: KeyboardEvent): void => {
		if (event.key !== 'Escape') return;
		// Esc cancels the drag only; the grid must not also clear the selection.
		event.preventDefault();
		event.stopPropagation();
		this.#end();
	};

	#end = (): void => {
		window.removeEventListener('pointermove', this.#onMove);
		window.removeEventListener('pointerup', this.#onUp);
		window.removeEventListener('pointercancel', this.#end);
		window.removeEventListener('keydown', this.#onKey, true);
		cancelAnimationFrame(this.#frame);
		this.#pressed = undefined;
		this.draggedIds = [];
		this.drop = undefined;
	};

	#update(): void {
		const body = this.#input.body();
		if (!body || this.draggedIds.length === 0) return;
		const parentOf = this.#input.parentOf();
		this.drop = resolveDrop({
			items: this.#input.items(),
			y: this.#clientY - body.getBoundingClientRect().top,
			rowHeight: ROW_HEIGHT_PX,
			moving: this.moving,
			nest: this.#input.nest(),
			draggedParentIds: this.draggedIds.map((id) => parentOf.get(id))
		});
	}

	#autoScroll = (): void => {
		const scroller = this.#input.scroller();
		if (scroller) {
			const { top, bottom } = scroller.getBoundingClientRect();
			const step =
				this.#clientY < top + EDGE_PX
					? -SCROLL_STEP_PX
					: this.#clientY > bottom - EDGE_PX
						? SCROLL_STEP_PX
						: 0;
			if (step !== 0) scroller.scrollTop += step;
		}
		// Every frame, not only on an edge scroll: a wheel or touchpad scroll moves the rows
		// under a still pointer, and the drop target must follow them.
		this.#update();
		this.#frame = requestAnimationFrame(this.#autoScroll);
	};
}
