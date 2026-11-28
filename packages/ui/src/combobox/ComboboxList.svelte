<script lang="ts">
	import { tick, type Snippet } from 'svelte';
	import * as Command from '../command/index.ts';
	import type { CommandRootApi } from '../command/command.svelte';
	import { uiText } from '../text/uiText.svelte.ts';
	import { AsyncOptions } from './asyncOptions.svelte.ts';
	import type { ComboboxOption, SearchOptions } from './combobox.types.ts';
	import { filterOptions } from './filterOptions.ts';

	// The open list of a combobox: a search box, the options (local filter, or the caller's
	// search), and a status line for loading, failure and no results. Mounted while open only.
	interface Props {
		options: readonly ComboboxOption[];
		search?: SearchOptions;
		selected: readonly string[];
		searchPlaceholder?: string;
		emptyText?: string;
		leading?: Snippet<[ComboboxOption]>;
		onpick: (option: ComboboxOption) => void;
		/** Backspace in an empty search box: a multi-select drops its last choice. */
		onbackspace?: () => void;
	}

	let {
		options,
		search,
		selected,
		searchPlaceholder,
		emptyText,
		leading,
		onpick,
		onbackspace
	}: Props = $props();

	let query = $state('');
	let api = $state<CommandRootApi | null>(null);

	// A new search function (another project's people…) gets a fresh list.
	const remote = $derived(search ? new AsyncOptions(search) : null);
	const shown = $derived(remote ? remote.options : filterOptions(options, query));
	const status = $derived.by(() => {
		if (remote?.hasFailed) return uiText.current.searchFailed;
		if (remote?.isLoading && shown.length === 0) return uiText.current.loading;
		if (shown.length === 0) return emptyText ?? uiText.current.noResults;
		return '';
	});

	function handleKeydown(event: KeyboardEvent): void {
		if (event.key === 'Backspace' && query === '') onbackspace?.();
	}

	// New results (a server answer, a narrower filter): highlight the first, so Enter picks it.
	$effect(() => {
		if (shown.length === 0) return;
		void tick().then(() => api?.updateSelectedToIndex(0));
	});

	$effect(() => {
		const list = remote;
		list?.setQuery('', true);
		return () => list?.dispose();
	});
</script>

<Command.Root bind:api shouldFilter={false} loop>
	<Command.Input
		bind:value={query}
		placeholder={searchPlaceholder ?? uiText.current.search}
		oninput={() => remote?.setQuery(query)}
		onkeydown={handleKeydown}
	/>
	<Command.List aria-busy={remote?.isLoading || undefined}>
		<div role="status" class="text-sm text-muted-foreground empty:hidden" class:py-6={status}>
			{#if status}<p class="text-center">{status}</p>{/if}
		</div>
		{#each shown as option (option.value)}
			<Command.Item
				value={option.value}
				disabled={option.disabled}
				data-checked={selected.includes(option.value) ? 'true' : undefined}
				onSelect={() => onpick(option)}
			>
				{@render leading?.(option)}
				<span class="grid min-w-0">
					<span class="truncate">{option.label}</span>
					{#if option.description}
						<span class="truncate text-xs text-muted-foreground">{option.description}</span>
					{/if}
				</span>
			</Command.Item>
		{/each}
	</Command.List>
</Command.Root>
