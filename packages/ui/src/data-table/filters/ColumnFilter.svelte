<script lang="ts" generics="TRow extends RowData">
	import type { RowData } from '@tanstack/svelte-table';
	import Funnel from '@lucide/svelte/icons/funnel';
	import { Input } from '../../input/index.ts';
	import * as Popover from '../../popover/index.ts';
	import { uiText } from '../../text/uiText.svelte.ts';
	import type { ColumnControls } from '../header/columnControls.svelte.ts';
	import type { DataColumn } from '../dataTable.types.ts';
	import RangeFilter from './RangeFilter.svelte';
	import ValuesFilter from './ValuesFilter.svelte';

	// The funnel button in a filterable column's header and the filter it opens.
	interface Props {
		column: DataColumn<TRow>;
		controls: ColumnControls<TRow>;
		open: boolean;
	}

	let { column, controls, open = $bindable() }: Props = $props();

	const value = $derived(controls.filterOf(column.id));
	const active = $derived(value !== undefined);
	const set = (next: Parameters<ColumnControls<TRow>['setFilter']>[1]) =>
		controls.setFilter(column.id, next);
</script>

<Popover.Root bind:open>
	<Popover.Trigger
		class="flex size-6 shrink-0 items-center justify-center rounded-md hover:bg-background hover:text-foreground focus-visible:opacity-100 data-[active=true]:text-primary data-[active=true]:opacity-100 data-[state=open]:opacity-100 {active
			? ''
			: 'opacity-0 group-hover/header:opacity-100'}"
		aria-label={uiText.current.filterColumn(column.header)}
		data-active={active}
		data-filter-trigger={column.id}
	>
		<Funnel class="size-3.5" fill={active ? 'currentColor' : 'none'} />
	</Popover.Trigger>
	<Popover.Content
		align="start"
		class="w-64 gap-3 p-3"
		aria-label={uiText.current.filterColumn(column.header)}
	>
		{#if column.filter === 'values'}
			<ValuesFilter
				entries={open ? controls.facetsOf(column) : []}
				selected={Array.isArray(value) ? value : []}
				onchange={set}
			/>
		{:else if column.filter === 'text'}
			<Input
				class="h-8"
				value={typeof value === 'string' ? value : ''}
				placeholder={uiText.current.search}
				aria-label={uiText.current.filterColumn(column.header)}
				oninput={(event: Event) => set((event.currentTarget as HTMLInputElement).value)}
			/>
		{:else if column.filter === 'dateRange' || column.filter === 'numberRange'}
			<RangeFilter
				kind={column.filter}
				value={typeof value === 'object' && !Array.isArray(value) ? value : undefined}
				onchange={set}
			/>
		{/if}
		<button
			type="button"
			class="justify-self-start text-xs text-primary hover:underline disabled:opacity-50"
			disabled={!active}
			onclick={() => set(undefined)}
		>
			{uiText.current.clearFilter}
		</button>
	</Popover.Content>
</Popover.Root>
