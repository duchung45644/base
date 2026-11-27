<script lang="ts">
	import { untrack } from 'svelte';
	import {
		DataTable,
		type ColumnFilterRule,
		type DataColumn,
		type PaginationState,
		type SortRule
	} from '@eiol/ui/data-table';
	import { fetchDemoPage, type DemoPage, type DemoPageQuery } from './serverDemoApi.ts';
	import type { DemoItem } from './tableDemoData.ts';

	// Plain async + $state: TanStack Query belongs in features/*/api, not in a dev route.
	let sorting = $state<SortRule[]>([]);
	let columnFilters = $state<ColumnFilterRule[]>([]);
	let pagination = $state<PaginationState>({ pageIndex: 0, pageSize: 25 });
	let page = $state<DemoPage>();
	let loading = $state(true);
	let requests = $state<string[]>([]);
	let latest = 0;
	// ?serverLatency=ms slows the fake endpoint, so a test can look at the loading states.
	const latencyMs = Number(new URLSearchParams(location.search).get('serverLatency')) || undefined;

	const describe = (query: DemoPageQuery) =>
		`p${query.pageIndex}/${query.pageSize}` +
		(query.sorting.length ? ` ${query.sorting[0]?.columnId}` : '') +
		(query.filters.length ? ` f${query.filters.length}` : '');

	$effect(() => {
		const query: DemoPageQuery = {
			...pagination,
			sorting: $state.snapshot(sorting),
			filters: $state.snapshot(columnFilters)
		};
		const ticket = ++latest;
		loading = true;
		untrack(() => (requests = [...requests, describe(query)]));
		void fetchDemoPage(query, latencyMs).then((next) => {
			// Only the newest answer counts; the previous page stays on screen until it arrives.
			if (ticket !== latest) return;
			page = next;
			loading = false;
		});
	});

	const columns: DataColumn<DemoItem>[] = [
		{
			id: 'title',
			header: 'Title',
			value: (r) => r.title,
			size: 220,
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
		{ id: 'assignee', header: 'Assignee', value: (r) => r.assignee, size: 140, sortable: true },
		{ id: 'estimate', header: 'Hours', value: (r) => r.estimate, size: 90, sortable: true }
	];
</script>

<section class="grid gap-4" aria-labelledby="server-table-title">
	<h2 id="server-table-title" class="text-lg font-semibold">Server-paged table</h2>
	<p class="text-sm text-muted-foreground">
		300 rows behind a fake endpoint with 300 ms latency · requests:
		<b data-testid="server-requests">{requests.join(' · ')}</b>
	</p>
	<DataTable
		class="h-[360px]"
		label="Server items"
		rows={page?.rows ?? []}
		{columns}
		getRowId={(row) => row.id}
		manualSorting
		manualFiltering
		manualPagination
		rowCount={page?.total ?? 0}
		facets={page?.facets}
		{loading}
		bind:sorting
		bind:columnFilters
		bind:pagination
	/>
</section>
