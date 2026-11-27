// Rubber-band selection, as in Finder or Airtable: press on a row (not on a control) and drag
// to draw a box; every row the box crosses is selected. Shift / Ctrl / Cmd adds to the current
// selection. Near the top or bottom edge the table scrolls on its own. Esc puts the selection
// back as it was. A press that does not travel MARQUEE_START_PX stays a plain click.
import type { FlatItem } from '../body/flattenRows.ts';
import { ROW_HEIGHT_PX } from '../body/layout.ts';

const MARQUEE_START_PX = 5;
/** Distance from the scroller's edge where auto-scroll starts, and its speed per frame. */
const EDGE_PX = 32;
const SCROLL_STEP_PX = 12;
/** Presses here keep their own meaning: controls, editors, the drag handle, text fields. */
const OWN_GESTURE =
	'button, a, input, textarea, select, label, [contenteditable], [role="checkbox"], [role="combobox"], [data-drag-handle]';

export interface MarqueeInput<TRow> {
	body: () => HTMLElement | undefined;
	items: () => FlatItem<TRow>[];
	/** Rows shown only as ancestors of filter matches: never selected. */
	contextIds: () => ReadonlySet<string>;
	selectedIds: () => string[];
	/** Undefined when the table has no selection. */
	setSelectedIds: () => ((ids: string[]) => void) | undefined;
}

export interface MarqueeBox {
	left: number;
	top: number;
	width: number;
	height: number;
}

export class MarqueeSelect<TRow> {
	/** The box being drawn, in the body's coordinates; undefined when none. */
	box = $state<MarqueeBox>();
	readonly #input: MarqueeInput<TRow>;
	#origin = { x: 0, y: 0 };
	#pointer = { x: 0, y: 0 };
	#base: string[] = [];
	#before: string[] = [];
	#frame = 0;

	constructor(input: MarqueeInput<TRow>) {
		this.#input = input;
	}

	start = (event: PointerEvent): void => {
		const body = this.#input.body();
		const target = event.target instanceof Element ? event.target : null;
		if (
			event.button !== 0 ||
			!body ||
			!this.#input.setSelectedIds() ||
			target?.closest(OWN_GESTURE)
		)
			return;
		const rect = body.getBoundingClientRect();
		this.#origin = { x: event.clientX - rect.left, y: event.clientY - rect.top };
		this.#pointer = { x: event.clientX, y: event.clientY };
		this.#before = this.#input.selectedIds();
		const adding = event.shiftKey || event.ctrlKey || event.metaKey;
		this.#base = adding ? this.#before : [];
		window.addEventListener('pointermove', this.#move);
		window.addEventListener('pointerup', this.#end);
		window.addEventListener('keydown', this.#key, true);
	};

	#move = (event: PointerEvent): void => {
		this.#pointer = { x: event.clientX, y: event.clientY };
		if (!this.box) {
			const body = this.#input.body();
			if (!body) return;
			const rect = body.getBoundingClientRect();
			const dx = event.clientX - rect.left - this.#origin.x;
			const dy = event.clientY - rect.top - this.#origin.y;
			if (Math.hypot(dx, dy) < MARQUEE_START_PX) return;
			this.#frame = requestAnimationFrame(this.#autoScroll);
		}
		// The press would otherwise select the cells' text as it travels.
		window.getSelection()?.removeAllRanges();
		this.#update();
	};

	#update(): void {
		const body = this.#input.body();
		const setSelectedIds = this.#input.setSelectedIds();
		if (!body || !setSelectedIds) return;
		const rect = body.getBoundingClientRect();
		const x = this.#pointer.x - rect.left;
		const y = Math.max(0, Math.min(rect.height - 1, this.#pointer.y - rect.top));
		const top = Math.min(this.#origin.y, y);
		const bottom = Math.max(this.#origin.y, y);
		this.box = {
			left: Math.min(this.#origin.x, x),
			top,
			width: Math.abs(x - this.#origin.x),
			height: bottom - top
		};
		const context = this.#input.contextIds();
		const crossed = this.#input
			.items()
			.slice(Math.floor(top / ROW_HEIGHT_PX), Math.floor(bottom / ROW_HEIGHT_PX) + 1)
			.flatMap((item) => (item.kind === 'row' && !context.has(item.id) ? [item.id] : []));
		const base = this.#base;
		setSelectedIds([...base, ...crossed.filter((id) => !base.includes(id))]);
	}

	#autoScroll = (): void => {
		const scroller = this.#input.body()?.parentElement;
		if (!this.box || !scroller) return;
		const rect = scroller.getBoundingClientRect();
		const step =
			this.#pointer.y < rect.top + EDGE_PX
				? -SCROLL_STEP_PX
				: this.#pointer.y > rect.bottom - EDGE_PX
					? SCROLL_STEP_PX
					: 0;
		if (step !== 0) {
			scroller.scrollTop += step;
			this.#update();
		}
		this.#frame = requestAnimationFrame(this.#autoScroll);
	};

	#end = (): void => {
		const drew = this.box !== undefined;
		this.#stop();
		if (!drew) return;
		// The release is not a click on the row under it.
		const swallow = (event: MouseEvent) => event.stopPropagation();
		window.addEventListener('click', swallow, { capture: true, once: true });
		setTimeout(() => window.removeEventListener('click', swallow, true));
	};

	#key = (event: KeyboardEvent): void => {
		if (event.key !== 'Escape' || !this.box) return;
		event.preventDefault();
		event.stopPropagation();
		this.#input.setSelectedIds()?.(this.#before);
		this.#stop();
	};

	#stop(): void {
		cancelAnimationFrame(this.#frame);
		this.box = undefined;
		window.removeEventListener('pointermove', this.#move);
		window.removeEventListener('pointerup', this.#end);
		window.removeEventListener('keydown', this.#key, true);
	}
}
