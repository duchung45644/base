// Paging maths for any paged list (DataTable's footer, notification history, search results):
// which page buttons to show, which rows a page holds, and the "a–b of n" range. Pure
// functions; Pagination.svelte and DataTable only read them.

export interface PaginationState {
	/** 0-based. */
	pageIndex: number;
	pageSize: number;
}

export const PAGE_SIZE_OPTIONS = [25, 50, 100];

/** At most this many entries (page numbers and gaps) between "previous" and "next". */
const MAX_PAGE_BUTTONS = 7;

export type PageListEntry = number | 'gap';

export function countPages(total: number, pageSize: number): number {
	return Math.max(1, Math.ceil(total / Math.max(1, pageSize)));
}

/** The page index actually shown: a page past the end (rows were deleted) shows the last one. */
export function clampPageIndex(pageIndex: number, total: number, pageSize: number): number {
	return Math.min(Math.max(0, pageIndex), countPages(total, pageSize) - 1);
}

export interface PageWindow {
	/** Rows across every page (0 when the table is not paged). */
	total: number;
	/** The page actually shown: the bound index clamped to the last page. */
	pageIndex: number;
	/** Rows on earlier pages, so aria-rowindex counts across the whole set. */
	offset: number;
}

export function buildPageWindow(
	pagination: PaginationState | undefined,
	total: number
): PageWindow {
	if (!pagination) return { total: 0, pageIndex: 0, offset: 0 };
	const pageIndex = clampPageIndex(pagination.pageIndex, total, pagination.pageSize);
	return { total, pageIndex, offset: pageIndex * pagination.pageSize };
}

/** 1-based first and last row number on the page; both 0 when there are no rows. */
export function buildPageRange(
	pagination: PaginationState,
	total: number
): { from: number; to: number } {
	if (total === 0) return { from: 0, to: 0 };
	const index = clampPageIndex(pagination.pageIndex, total, pagination.pageSize);
	const from = index * pagination.pageSize + 1;
	return { from, to: Math.min(total, from + pagination.pageSize - 1) };
}

/**
 * Page buttons as GitHub and Jira show them: always the first and the last page, the pages
 * around the current one, and a gap (…) for what is skipped — never more than 7 entries.
 */
export function buildPageList(pageIndex: number, pageCount: number): PageListEntry[] {
	const all = Array.from({ length: pageCount }, (_, index) => index);
	if (pageCount <= MAX_PAGE_BUTTONS) return all;
	const last = pageCount - 1;
	if (pageIndex <= 3) return [0, 1, 2, 3, 4, 'gap', last];
	if (pageIndex >= last - 3) return [0, 'gap', ...all.slice(last - 4)];
	return [0, 'gap', pageIndex - 1, pageIndex, pageIndex + 1, 'gap', last];
}

/**
 * The rows of one client-side page. A page counts top-level rows; loaded children stay with
 * their parent, so a parent and its sub-rows are never split across pages.
 * Returns every row, and the top-level count, when `pagination` is undefined.
 */
export function slicePage<TRow>(
	rows: TRow[],
	getRowId: (row: TRow) => string,
	parentOf: ReadonlyMap<string, string>,
	pagination: PaginationState | undefined
): { rows: TRow[]; total: number } {
	const roots = rows.filter((row) => !parentOf.has(getRowId(row)));
	if (!pagination) return { rows, total: roots.length };
	const index = clampPageIndex(pagination.pageIndex, roots.length, pagination.pageSize);
	const start = index * pagination.pageSize;
	const kept = new Set(roots.slice(start, start + pagination.pageSize).map(getRowId));
	const rootOf = (id: string): string => {
		let current = id;
		for (let parent = parentOf.get(current); parent !== undefined; parent = parentOf.get(current))
			current = parent;
		return current;
	};
	return { rows: rows.filter((row) => kept.has(rootOf(getRowId(row)))), total: roots.length };
}
