// Rows and columns glide to their new place when the order changes (FLIP: First, Last,
// Invert, Play). Only the transform is animated, through the Web Animations API: the inline
// style keeps the final place, so the virtualizer's positions and the pointer maths (which
// work from indexes) never see the motion. Nothing moves under prefers-reduced-motion.

const GLIDE_MS = 180;
const EASING = 'cubic-bezier(0.2, 0, 0, 1)';
/** Tags our animations so a running one can be told from other CSS transitions. */
export const GLIDE_ANIMATION_ID = 'dt-glide';

export function prefersReducedMotion(): boolean {
	return typeof matchMedia !== 'function' || matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function play(element: Element, from: string, to: string): void {
	for (const running of element.getAnimations())
		if (running.id === GLIDE_ANIMATION_ID) running.cancel();
	const animation = element.animate([{ transform: from }, { transform: to }], {
		duration: GLIDE_MS,
		easing: EASING
	});
	animation.id = GLIDE_ANIMATION_ID;
}

/** True when the ids both lists share are in a different order (not a mere add or remove). */
export function isReordered(before: string[], after: string[]): boolean {
	const shared = new Set(after);
	const kept = before.filter((id) => shared.has(id));
	const keptSet = new Set(kept);
	const now = after.filter((id) => keptSet.has(id));
	return kept.some((id, index) => now[index] !== id);
}

/**
 * Glides each drawn row from its old offset to its new one. `rowTop` is the final translateY
 * of a row at an index; travel is capped at one viewport so a row from far away does not
 * streak across the whole table.
 */
export function glideRows(
	body: HTMLElement,
	domPrefix: string,
	before: ReadonlyMap<string, number>,
	after: ReadonlyMap<string, number>,
	rowTop: (index: number) => number,
	maxTravel: number
): void {
	const prefix = `${domPrefix}-`;
	for (const row of body.querySelectorAll<HTMLElement>(':scope > [role="row"]')) {
		if (!row.id.startsWith(prefix)) continue;
		const id = row.id.slice(prefix.length);
		const from = before.get(id);
		const to = after.get(id);
		if (from === undefined || to === undefined || from === to) continue;
		const end = rowTop(to);
		const travel = Math.max(-maxTravel, Math.min(maxTravel, rowTop(from) - end));
		play(row, `translateY(${end + travel}px)`, `translateY(${end}px)`);
	}
}

/** Glides the header cell and every drawn body cell of each column whose left edge moved. */
export function glideColumns(
	grid: HTMLElement,
	before: ReadonlyMap<string, number>,
	after: ReadonlyMap<string, number>
): void {
	for (const [id, left] of after) {
		const previous = before.get(id);
		if (previous === undefined || previous === left) continue;
		const cells = grid.querySelectorAll(`[data-column-id="${CSS.escape(id)}"]`);
		for (const cell of cells) play(cell, `translateX(${previous - left}px)`, 'translateX(0)');
	}
}

/** Ends every glide under `root` at its final place. A new press calls it first, so a drag or
 *  a marquee measures where things are, not where an animation is drawing them. */
export function finishGlides(root: Element): void {
	for (const animation of root.getAnimations({ subtree: true }))
		if (animation.id === GLIDE_ANIMATION_ID) animation.finish();
}
