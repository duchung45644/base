<script lang="ts" generics="TRow extends RowData">
	import type { RowData } from '@tanstack/svelte-table';
	import ArrowDown from '@lucide/svelte/icons/arrow-down';
	import ArrowLeft from '@lucide/svelte/icons/arrow-left';
	import ArrowRight from '@lucide/svelte/icons/arrow-right';
	import ArrowUp from '@lucide/svelte/icons/arrow-up';
	import Ellipsis from '@lucide/svelte/icons/ellipsis';
	import EyeOff from '@lucide/svelte/icons/eye-off';
	import Funnel from '@lucide/svelte/icons/funnel';
	import Pin from '@lucide/svelte/icons/pin';
	import PinOff from '@lucide/svelte/icons/pin-off';
	import X from '@lucide/svelte/icons/x';
	import * as DropdownMenu from '../../dropdown-menu/index.ts';
	import { uiText } from '../../text/uiText.svelte.ts';
	import type { ColumnControls } from './columnControls.svelte.ts';
	import type { DataColumn } from '../dataTable.types.ts';

	// The ⋯ menu of a column header: sort, move (the keyboard way to reorder), pin, hide, filter.
	interface Props {
		column: DataColumn<TRow>;
		controls: ColumnControls<TRow>;
		sortable: boolean;
		sorted: false | 'asc' | 'desc';
		hideable: boolean;
		onsort: (descending: boolean | undefined) => void;
		/** Opens the column's filter once the menu has closed. */
		onfilter: () => void;
	}

	let { column, controls, sortable, sorted, hideable, onsort, onfilter }: Props = $props();

	const pinned = $derived(controls.isPinned(column.id));
	// Set by the Filter item: the menu must not hand focus back to its trigger, or that would
	// close the filter it opens.
	let filterNext = false;
</script>

<DropdownMenu.Root>
	<DropdownMenu.Trigger
		class="flex size-6 shrink-0 items-center justify-center rounded-md opacity-0 group-hover/header:opacity-100 hover:bg-background hover:text-foreground focus-visible:opacity-100 data-[state=open]:opacity-100"
		aria-label={uiText.current.columnMenu(column.header)}
		data-column-menu={column.id}
	>
		<Ellipsis class="size-3.5" />
	</DropdownMenu.Trigger>
	<DropdownMenu.Content
		align="end"
		class="w-48"
		onCloseAutoFocus={(event: Event) => {
			if (!filterNext) return;
			filterNext = false;
			event.preventDefault();
			onfilter();
		}}
	>
		{#if sortable}
			<DropdownMenu.Item onSelect={() => onsort(false)}>
				<ArrowUp />{uiText.current.sortAscending}
			</DropdownMenu.Item>
			<DropdownMenu.Item onSelect={() => onsort(true)}>
				<ArrowDown />{uiText.current.sortDescending}
			</DropdownMenu.Item>
			{#if sorted}
				<DropdownMenu.Item onSelect={() => onsort(undefined)}>
					<X />{uiText.current.clearSort}
				</DropdownMenu.Item>
			{/if}
			<DropdownMenu.Separator />
		{/if}
		{#if !pinned}
			<DropdownMenu.Item
				disabled={!controls.canMove(column.id, 'left')}
				onSelect={() => controls.move(column.id, 'left')}
			>
				<ArrowLeft />{uiText.current.moveLeft}
			</DropdownMenu.Item>
			<DropdownMenu.Item
				disabled={!controls.canMove(column.id, 'right')}
				onSelect={() => controls.move(column.id, 'right')}
			>
				<ArrowRight />{uiText.current.moveRight}
			</DropdownMenu.Item>
		{/if}
		{#if column.pinnable !== false}
			<DropdownMenu.Item
				onSelect={() => (pinned ? controls.unpin(column.id) : controls.pin(column.id))}
			>
				{#if pinned}<PinOff />{uiText.current.unpin}{:else}<Pin />{uiText.current.pinLeft}{/if}
			</DropdownMenu.Item>
		{/if}
		{#if hideable}
			<DropdownMenu.Item onSelect={() => controls.hide(column.id)}>
				<EyeOff />{uiText.current.hideColumn}
			</DropdownMenu.Item>
		{/if}
		{#if column.filter}
			<DropdownMenu.Separator />
			<DropdownMenu.Item onSelect={() => (filterNext = true)}>
				<Funnel />{uiText.current.filter}
			</DropdownMenu.Item>
		{/if}
	</DropdownMenu.Content>
</DropdownMenu.Root>
