// Scrollbars show only while something scrolls (see `.is-scrolling` in app.css): the class goes
// on the element that is scrolling and comes off a moment after it stops.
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
