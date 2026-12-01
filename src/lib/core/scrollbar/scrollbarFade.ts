// Marks the element that is scrolling with `.is-scrolling`, and clears the mark a moment after it
// stops. Only boxes with the class `scrollbar-fade` use it (app.css): their scrollbar shows while
// they scroll and hides when idle; every other scrollbar is always shown.
//
// The listener sits on `document` in the capture phase: 'scroll' does not bubble, so a bubble
// listener there would never hear a scroll box deep in the page, while capture sees them all.
export const SCROLLBAR_IDLE_MS = 800;

const idleTimers = new WeakMap<Element, ReturnType<typeof setTimeout>>();

/** Starts the fade for the whole document; returns the function that stops it. */
export function startScrollbarFade(root: Document = document): () => void {
	const onScroll = (event: Event): void => {
		// The page itself scrolls as the document; its scrollbar belongs to <html>.
		const target = event.target === root ? root.documentElement : event.target;
		if (!(target instanceof Element)) return;
		target.classList.add('is-scrolling');
		clearTimeout(idleTimers.get(target));
		idleTimers.set(
			target,
			setTimeout(() => target.classList.remove('is-scrolling'), SCROLLBAR_IDLE_MS)
		);
	};
	root.addEventListener('scroll', onScroll, { capture: true, passive: true });
	return () => root.removeEventListener('scroll', onScroll, { capture: true });
}
