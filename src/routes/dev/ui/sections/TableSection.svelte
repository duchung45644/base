<script lang="ts">
	import Pencil from '@lucide/svelte/icons/pencil';
	import Trash2 from '@lucide/svelte/icons/trash-2';
	import { toast } from 'svelte-sonner';
	import { Badge } from '#lib/ui/badge/index.ts';
	import { confirm } from '#lib/ui/confirm/index.ts';
	import { DataTable, type DataColumn, type SortRule } from '#lib/ui/data-table/index.ts';
	import { buildDemoItems, type DemoItem } from './tableDemoData.ts';

	let items = $state(buildDemoItems(2000));
	let sorting = $state<SortRule[]>([]);
	let selectedIds = $state<string[]>([]);
	let opened = $state('—');

	const columns: DataColumn<DemoItem>[] = [
		{
			id: 'title',
			header: 'Title',
			value: (r) => r.title,
			size: 220,
			sortable: true,
			hideable: false
		},
		{
			id: 'status',
			header: 'Status',
			value: (r) => r.status,
			cell: statusCell,
			size: 120,
			sortable: true
		},
		{ id: 'assignee', header: 'Assignee', value: (r) => r.assignee, size: 140, sortable: true },
		{
			id: 'due',
			header: 'Due',
			value: (r) => r.due.toISOString().slice(0, 10),
			sortValue: (r) => r.due,
			size: 130,
			sortable: true
		},
		{
			id: 'estimate',
			header: 'Hours',
			value: (r) => r.estimate,
			size: 90,
			sortable: true,
			align: 'end'
		}
	];

	async function remove(ids: string[]): Promise<void> {
		const ok = await confirm({
			title: ids.length === 1 ? 'Delete this item?' : `Delete ${ids.length} items?`,
			confirmLabel: 'Delete',
			tone: 'danger'
		});
		if (!ok) return;
		const gone = new Set(ids);
		items = items.filter((item) => !gone.has(item.id));
		selectedIds = selectedIds.filter((id) => !gone.has(id));
		toast.success(`Deleted ${ids.length}`);
	}

	function markDone(ids: string[]): void {
		const done = new Set(ids);
		items = items.map((item) => (done.has(item.id) ? { ...item, status: 'done' } : item));
		selectedIds = [];
	}
</script>

{#snippet statusCell(row: DemoItem)}
	<Badge
		variant={row.status === 'done' ? 'secondary' : row.status === 'doing' ? 'default' : 'outline'}
	>
		{row.status}
	</Badge>
{/snippet}

<section class="grid gap-4" aria-labelledby="table-title">
	<h2 id="table-title" class="text-lg font-semibold">Data table</h2>
	<p class="text-sm text-muted-foreground">
		{items.length} rows · opened: <b data-testid="table-opened">{opened}</b> · sorted by:
		<b data-testid="table-sorting">
			{sorting.map((s) => `${s.columnId}${s.descending ? '↓' : '↑'}`).join(', ') || '—'}
		</b>
	</p>
	<DataTable
		class="h-[420px]"
		label="Work items"
		rows={items}
		{columns}
		getRowId={(row) => row.id}
		pinnedColumnIds={['title']}
		bind:sorting
		bind:selectedIds
		onopen={(row) => (opened = row.title)}
		rowActions={[
			{ label: 'Rename', icon: Pencil, run: (row) => toast(`Rename ${row.title}`) },
			{ label: 'Delete', icon: Trash2, tone: 'danger', run: (row) => void remove([row.id]) }
		]}
		bulkActions={[
			{ label: 'Mark done', run: markDone },
			{ label: 'Delete', icon: Trash2, tone: 'danger', run: (ids) => void remove(ids) }
		]}
	/>
</section>
