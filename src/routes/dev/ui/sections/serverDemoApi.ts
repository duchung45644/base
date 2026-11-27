// A fake paged endpoint for the workbench: sorts, filters, counts facets and pages 300 rows
// on the "server" side, after a 300 ms delay, so the table's server mode can be tried.
import type { ColumnFilterRule, SortRule } from '@eiol/ui/data-table';
import { buildDemoItems, type DemoItem } from './tableDemoData.ts';

export const SERVER_LATENCY_MS = 300;
const ALL = buildDemoItems(300);

export interface DemoPageQuery {
	pageIndex: number;
	pageSize: number;
	sorting: SortRule[];
	filters: ColumnFilterRule[];
}

export interface DemoPage {
	rows: DemoItem[];
	total: number;
	facets: Record<string, Record<string, number>>;
}

function matches(item: DemoItem, rule: ColumnFilterRule): boolean {
	const value = rule.value;
	if (rule.columnId === 'status' && Array.isArray(value))
		return value.length === 0 || value.includes(item.status ?? '');
	if (rule.columnId === 'title' && typeof value === 'string')
		return item.title.toLowerCase().includes(value.toLowerCase());
	return true;
}

function compare(a: DemoItem, b: DemoItem, rule: SortRule): number {
	const left = a[rule.columnId];
	const right = b[rule.columnId];
	const order =
		left instanceof Date && right instanceof Date
			? left.getTime() - right.getTime()
			: String(left).localeCompare(String(right), undefined, { numeric: true });
	return rule.descending ? -order : order;
}

/** Status counts among the rows the OTHER filters keep, as a faceted search returns them. */
function countStatuses(filters: ColumnFilterRule[]): Record<string, number> {
	const others = filters.filter((rule) => rule.columnId !== 'status');
	const counts: Record<string, number> = {};
	for (const item of ALL.filter((row) => others.every((rule) => matches(row, rule))))
		counts[item.status ?? ''] = (counts[item.status ?? ''] ?? 0) + 1;
	return counts;
}

export async function fetchDemoPage(
	query: DemoPageQuery,
	latencyMs = SERVER_LATENCY_MS
): Promise<DemoPage> {
	await new Promise((resolve) => setTimeout(resolve, latencyMs));
	const kept = ALL.filter((item) => query.filters.every((rule) => matches(item, rule)));
	const sorted = [...kept].sort((a, b) => {
		for (const rule of query.sorting) {
			const order = compare(a, b, rule);
			if (order !== 0) return order;
		}
		return 0;
	});
	const start = query.pageIndex * query.pageSize;
	return {
		rows: sorted.slice(start, start + query.pageSize),
		total: kept.length,
		facets: { status: countStatuses(query.filters) }
	};
}
