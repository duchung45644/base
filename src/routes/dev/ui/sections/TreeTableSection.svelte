<script lang="ts">
	import { DataTable, type DataColumn, type SortRule } from '@eiol/ui/data-table';
	import { buildDemoChildren, buildDemoItems, type DemoItem } from './tableDemoData.ts';

	const LOAD_DELAY_MS = 600;
	/** This row's first load fails, to show the retry path. */
	const FLAKY_ID = 'item-10';

	const items = buildDemoItems(60);
	let childrenById = $state<Record<string, DemoItem[]>>({});
	let failedOnce = false;
	let sorting = $state<SortRule[]>([]);
	let selectedIds = $state<string[]>([]);
	let expandedIds = $state<string[]>([]);
	let collapsedGroupKeys = $state<string[]>([]);

	const columns: DataColumn<DemoItem>[] = [
		{ id: 'title', header: 'Title', value: (r) => r.title, size: 260, sortable: true },
		{ id: 'status', header: 'Status', value: (r) => r.status, size: 120, sortable: true },
		{ id: 'assignee', header: 'Assignee', value: (r) => r.assignee, size: 140, sortable: true },
		{
			id: 'estimate',
			header: 'Hours',
			value: (r) => r.estimate,
			size: 90,
			sortable: true,
			align: 'end'
		}
	];

	// Every second top-level row has sub-items; sub-items have none.
	const hasChildren = (row: DemoItem) => !row.id.includes('.') && Number(row.id.slice(5)) % 2 === 0;

	async function loadChildren(row: DemoItem): Promise<void> {
		await new Promise((done) => setTimeout(done, LOAD_DELAY_MS));
		if (row.id === FLAKY_ID && !failedOnce) {
			failedOnce = true;
			throw new Error('demo: first load fails');
		}
		childrenById = { ...childrenById, [row.id]: buildDemoChildren(row) };
	}
</script>

<section class="grid gap-4" aria-labelledby="tree-table-title">
	<h2 id="tree-table-title" class="text-lg font-semibold">Data table: groups and tree</h2>
	<p class="text-sm text-muted-foreground">
		Grouped by status; even rows load 3 sub-items after {LOAD_DELAY_MS}ms ({FLAKY_ID} fails the first
		time) · selected: <b data-testid="tree-selected">{selectedIds.length}</b>
	</p>
	<DataTable
		class="h-[420px]"
		label="Grouped items"
		rows={items}
		{columns}
		getRowId={(row) => row.id}
		groupBy="status"
		groupOrder={['todo', 'doing', 'done']}
		groupTotals={{ done: 25 }}
		getChildren={(row) => childrenById[row.id] ?? (hasChildren(row) ? undefined : [])}
		{hasChildren}
		{loadChildren}
		bind:expandedIds
		bind:collapsedGroupKeys
		bind:sorting
		bind:selectedIds
		bulkActions={[{ label: 'Clear', run: () => (selectedIds = []) }]}
	/>
</section>
