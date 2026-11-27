<script lang="ts" generics="TRow extends RowData">
	import type { RowData } from '@tanstack/svelte-table';
	import Plus from '@lucide/svelte/icons/plus';
	import * as DropdownMenu from '../../dropdown-menu/index.ts';
	import { uiText } from '../../text/uiText.svelte.ts';
	import type { DataColumn } from '../dataTable.types.ts';

	// The "+" on a header's right border: shows a hidden column right there.
	interface Props {
		hidden: DataColumn<TRow>[];
		oninsert: (columnId: string) => void;
	}

	let { hidden, oninsert }: Props = $props();
</script>

<DropdownMenu.Root>
	<DropdownMenu.Trigger
		class="absolute top-1/2 -right-2 z-30 flex size-4 -translate-y-1/2 items-center justify-center rounded-full border border-border bg-background text-muted-foreground opacity-0 shadow-xs group-hover/header:opacity-100 hover:text-foreground focus-visible:opacity-100 data-[state=open]:opacity-100"
		aria-label={uiText.current.insertColumn}
		data-insert-column="true"
	>
		<Plus class="size-3" />
	</DropdownMenu.Trigger>
	<DropdownMenu.Content align="start" class="w-48">
		<DropdownMenu.Label>{uiText.current.insertColumn}</DropdownMenu.Label>
		{#each hidden as column (column.id)}
			<DropdownMenu.Item onSelect={() => oninsert(column.id)}>{column.header}</DropdownMenu.Item>
		{/each}
	</DropdownMenu.Content>
</DropdownMenu.Root>
