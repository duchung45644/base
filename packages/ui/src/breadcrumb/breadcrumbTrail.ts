// Which levels of a long breadcrumb stay on screen. Like MUI's maxItems and GitHub's file path:
// the first level (where you are in the app) and the last ones (where you are now) stay; the
// middle folds into one "…" menu, so the trail never wraps.

export interface BreadcrumbTrailItem {
	label: string;
	/** Omitted on the last item: it is the current page. */
	href?: string;
}

export interface BreadcrumbTrailView {
	head: BreadcrumbTrailItem[];
	hidden: BreadcrumbTrailItem[];
	tail: BreadcrumbTrailItem[];
}

/** maxItems counts the "…" as one slot; below 3 there is no room for first, "…" and last. */
export function buildBreadcrumbView(
	items: readonly BreadcrumbTrailItem[],
	maxItems: number
): BreadcrumbTrailView {
	const limit = Math.max(3, Math.floor(maxItems));
	if (items.length <= limit) return { head: [...items], hidden: [], tail: [] };
	const tailCount = limit - 2;
	return {
		head: items.slice(0, 1),
		hidden: items.slice(1, items.length - tailCount),
		tail: items.slice(items.length - tailCount)
	};
}
