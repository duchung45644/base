<script lang="ts">
	import Pencil from '@lucide/svelte/icons/pencil';
	import Trash2 from '@lucide/svelte/icons/trash-2';
	import { toast } from '@eiol/ui/sonner';
	import { Badge } from '@eiol/ui/badge';
	import { confirm } from '@eiol/ui/confirm';
	import {
		DataTable,
		PersistedLayout,
		type ColumnFilterRule,
		type DataColumn,
		type SortRule
	} from '@eiol/ui/data-table';
	import { createUserPreference } from '#lib/core/preferences/preferences.ts';
	import { buildDemoItems, type DemoItem } from './tableDemoData.ts';
	import { canEditDemo, FAILING_TITLE, saveDemoEdit } from './tableDemoEdit.ts';

	let items = $state(buildDemoItems(2000));
	let sorting = $state<SortRule[]>([]);
	let selectedIds = $state<string[]>([]);
	let opened = $state('—');
	let columnFilters = $state<ColumnFilterRule[]>([]);
	let lastEdit = $state('—');

	const STATUS_OPTIONS = ['todo', 'doing', 'done', 'blocked'].map((value) => ({
		value,
		label: value
	}));

	async function save(row: DemoItem, columnId: string, value: unknown): Promise<void> {
		const changed = await saveDemoEdit(columnId, value);
		const current = items.find((item) => item.id === row.id);
		items = items.map((item) => (item.id === row.id ? { ...item, ...changed } : item));
		lastEdit = `${current?.title ?? row.title} · ${columnId} = ${String(value)}`;
	}

	const columns: DataColumn<DemoItem>[] = [
		{
			id: 'title',
			header: 'Title',
			value: (r) => r.title,
			size: 220,
			sortable: true,
			hideable: false,
			defaultPinned: true,
			filter: 'text',
			editor: 'text'
		},
		{
			id: 'status',
			header: 'Status',
			value: (r) => r.status,
			cell: statusCell,
			size: 120,
			sortable: true,
			filter: 'values',
			editor: { kind: 'select', options: STATUS_OPTIONS }
		},
		{ id: 'assignee', header: 'Assignee', value: (r) => r.assignee, size: 140, sortable: true },
		{
			id: 'due',
			header: 'Due',
			value: (r) => r.due.toISOString().slice(0, 10),
			sortValue: (r) => r.due,
			editValue: (r) => r.due.toISOString().slice(0, 10),
			size: 130,
			sortable: true,
			editor: 'date'
		},
		{
			id: 'created',
			header: 'Created',
			value: (r) => r.created,
			size: 120,
			sortable: true,
			filter: 'dateRange'
		},
		{
			id: 'estimate',
			header: 'Hours',
			value: (r) => r.estimate,
			size: 90,
			sortable: true,
			align: 'end',
			filter: 'numberRange',
			editor: 'number'
		}
	];

	// The workbench has no session: a fixed dev scope stands in for user + workspace.
	const layout = new PersistedLayout({
		store: createUserPreference('table-layout:dev-work-items', {
			scope: () => ({ userId: 'dev', workspaceId: 'dev' })
		}),
		columns: () => columns
	});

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
		· order: <b data-testid="table-order">{layout.current.columnOrder.join(', ') || '—'}</b> ·
		filters:
		<b data-testid="table-filters">{JSON.stringify(columnFilters)}</b> · last edit:
		<b data-testid="table-last-edit">{lastEdit}</b>
	</p>
	<p class="text-sm text-muted-foreground">
		Double-click, Enter or F2 edits title, status, due and hours; saving the title "{FAILING_TITLE}"
		fails; rows whose id ends in 0 are read-only.
	</p>
	{#if layout.loaded}
		<DataTable
			class="h-[420px]"
			label="Work items"
			rows={items}
			{columns}
			getRowId={(row) => row.id}
			bind:pinnedColumnIds={layout.current.pinnedColumnIds}
			bind:columnOrder={layout.current.columnOrder}
			bind:columnSizes={layout.current.columnSizes}
			bind:hiddenColumnIds={layout.current.hiddenColumnIds}
			bind:columnFilters
			onedit={save}
			canEdit={canEditDemo}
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
	{/if}
</section>
