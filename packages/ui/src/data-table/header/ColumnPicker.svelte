<script lang="ts" generics="TRow extends RowData">
	import type { RowData } from '@tanstack/svelte-table';
	import Columns3 from '@lucide/svelte/icons/columns-3';
	import RotateCcw from '@lucide/svelte/icons/rotate-ccw';
	import { buttonVariants } from '../../button/index.ts';
	import * as DropdownMenu from '../../dropdown-menu/index.ts';
	import { uiText } from '../../text/uiText.svelte.ts';
	import type { DataTableModel } from '../createDataTable.svelte.ts';

	let { table, onreset }: { table: DataTableModel<TRow>; onreset: () => void } = $props();

	const hideable = $derived(table.getAllLeafColumns().filter((column) => column.getCanHide()));
</script>

<DropdownMenu.Root>
	<DropdownMenu.Trigger
		class={buttonVariants({ variant: 'ghost', size: 'icon-sm' })}
		aria-label={uiText.current.columns}
	>
		<Columns3 />
	</DropdownMenu.Trigger>
	<DropdownMenu.Content align="end" class="w-52">
		<DropdownMenu.Label>{uiText.current.columns}</DropdownMenu.Label>
		{#each hideable as column (column.id)}
			<DropdownMenu.CheckboxItem
				checked={column.getIsVisible()}
				onCheckedChange={(visible) => column.toggleVisibility(visible)}
				closeOnSelect={false}
			>
				{column.columnDef.header}
			</DropdownMenu.CheckboxItem>
		{/each}
		<DropdownMenu.Separator />
		<DropdownMenu.Item onSelect={onreset}>
			<RotateCcw />
			{uiText.current.resetLayout}
		</DropdownMenu.Item>
	</DropdownMenu.Content>
</DropdownMenu.Root>
