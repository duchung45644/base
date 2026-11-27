<script lang="ts">
	import {
		DataTable,
		type CellEditorContext,
		type DataColumn,
		type GroupTone,
		type RowGroup,
		type SortRule
	} from '@eiol/ui/data-table';
	import type { DemoItem } from './tableDemoData.ts';
	import { FAILING_TEXT, FLAKY_ID, TreeDemoState } from './treeDemoState.svelte.ts';

	const demo = new TreeDemoState();
	let sorting = $state<SortRule[]>([]);
	let selectedIds = $state<string[]>([]);
	let expandedIds = $state<string[]>([]);
	let collapsedGroupKeys = $state<string[]>([]);
	let lastMove = $state('—');
	let lastEdit = $state('—');

	const STATUS_TONES: Record<string, GroupTone> = {
		todo: 'neutral',
		doing: 'info',
		done: 'success',
		blocked: 'danger'
	};
	const groupByStatus = (row: DemoItem): RowGroup => ({
		key: row.status ?? '',
		label: row.status ?? '',
		tone: row.status ? STATUS_TONES[row.status] : undefined
	});
	const groupOrder = Object.entries(STATUS_TONES).map(([key, tone]) => ({ key, label: key, tone }));

	const columns: DataColumn<DemoItem>[] = [
		{
			id: 'title',
			header: 'Title',
			value: (r) => r.title,
			size: 260,
			sortable: true,
			filter: 'text'
		},
		{
			id: 'status',
			header: 'Status',
			value: (r) => r.status,
			size: 120,
			sortable: true,
			filter: 'values'
		},
		{
			id: 'assignee',
			header: 'Assignee',
			value: (r) => r.assignee,
			size: 140,
			sortable: true,
			editor: assigneeEditor
		},
		{
			id: 'estimate',
			header: 'Hours',
			value: (r) => r.estimate,
			size: 90,
			sortable: true,
			align: 'end',
			filter: 'numberRange'
		}
	];
</script>

<!-- A caller's own editor: the table hands it commit / cancel and leaves its keys alone. -->
{#snippet assigneeEditor({ value, commit, cancel }: CellEditorContext<DemoItem>)}
	<!-- svelte-ignore a11y_autofocus -->
	<input
		autofocus
		aria-label="Assignee name"
		value={String(value ?? '')}
		class="h-7 w-full min-w-0 rounded-md border border-input bg-background px-2 text-sm"
		onkeydown={(event) => {
			if (event.key === 'Enter') commit(event.currentTarget.value);
			else if (event.key === 'Escape') cancel();
		}}
	/>
{/snippet}

<section class="grid gap-4" aria-labelledby="tree-table-title">
	<h2 id="tree-table-title" class="text-lg font-semibold">Data table: groups and tree</h2>
	<p class="text-sm text-muted-foreground">
		Grouped by status; even rows load 3 sub-items after a delay ({FLAKY_ID} fails the first time). Drag
		the handle or Alt+↑/↓ to move; "+" between rows adds ("{FAILING_TEXT}" fails) · selected:
		<b data-testid="tree-selected">{selectedIds.length}</b> · last move:
		<b data-testid="tree-last-move">{lastMove}</b> · assignee (custom editor) last saved:
		<b data-testid="tree-last-edit">{lastEdit}</b>
	</p>
	<DataTable
		class="h-[420px]"
		label="Grouped items"
		rows={demo.rows}
		{columns}
		getRowId={(row) => row.id}
		groupBy={groupByStatus}
		{groupOrder}
		showEmptyGroups
		groupTotals={{ done: 25 }}
		getChildren={demo.getChildren}
		hasChildren={demo.hasChildren}
		loadChildren={demo.loadChildren}
		bind:expandedIds
		bind:collapsedGroupKeys
		bind:sorting
		bind:selectedIds
		bulkActions={[{ label: 'Clear', run: () => (selectedIds = []) }]}
		onmove={(move) => {
			demo.move(move);
			lastMove = `${move.ids.join(',')} → ${JSON.stringify(move.target)}`;
			// The new parent opens, so the rows just dropped into it stay in sight.
			const parentId = move.target.parentId;
			if (parentId && !expandedIds.includes(parentId)) expandedIds = [...expandedIds, parentId];
		}}
		oncreate={demo.create}
		onedit={async (row, columnId, value) => {
			lastEdit = `${row.title} · ${columnId} = ${String(value)}`;
		}}
	/>
</section>
