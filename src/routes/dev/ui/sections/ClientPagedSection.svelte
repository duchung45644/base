<script lang="ts">
	import {
		DataTable,
		type ColumnFilterRule,
		type DataColumn,
		type PaginationState,
		type SortRule
	} from '@eiol/ui/data-table';
	import { buildDemoItems, type DemoItem } from './tableDemoData.ts';

	const items = buildDemoItems(120);
	let sorting = $state<SortRule[]>([]);
	let columnFilters = $state<ColumnFilterRule[]>([]);
	let pagination = $state<PaginationState>({ pageIndex: 0, pageSize: 25 });

	const columns: DataColumn<DemoItem>[] = [
		{
			id: 'title',
			header: 'Title',
			value: (r) => r.title,
			size: 220,
			sortable: true,
			filter: 'text'
		},
		{ id: 'assignee', header: 'Assignee', value: (r) => r.assignee, size: 140, sortable: true },
		{ id: 'estimate', header: 'Hours', value: (r) => r.estimate, size: 90, sortable: true }
	];
</script>

<section class="grid gap-4" aria-labelledby="paged-table-title">
	<h2 id="paged-table-title" class="text-lg font-semibold">Client-paged table</h2>
	<p class="text-sm text-muted-foreground">
		120 rows paged in the browser · page index: <b data-testid="paged-index">
			{pagination.pageIndex}
		</b>
	</p>
	<DataTable
		class="h-[360px]"
		label="Paged items"
		rows={items}
		{columns}
		getRowId={(row) => row.id}
		bind:sorting
		bind:columnFilters
		bind:pagination
	/>
</section>
