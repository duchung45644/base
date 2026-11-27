// Turns DataTable's `groupBy` prop into the function flattenRows calls: a column id groups by
// that column's value (key and label alike).
import type { DataColumn } from '../dataTable.types.ts';
import type { RowGroup } from '../body/flattenRows.ts';

export function resolveGroupBy<TRow>(
	groupBy: string | ((row: TRow) => RowGroup) | undefined,
	columnsById: Map<string, DataColumn<TRow>>
): ((row: TRow) => RowGroup) | undefined {
	if (groupBy === undefined || typeof groupBy === 'function') return groupBy;
	const column = columnsById.get(groupBy);
	return (row: TRow): RowGroup => {
		const label = String(column?.value?.(row) ?? '');
		return { key: label, label };
	};
}
