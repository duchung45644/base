<script lang="ts">
	import ChevronLeft from '@lucide/svelte/icons/chevron-left';
	import ChevronRight from '@lucide/svelte/icons/chevron-right';
	import ChevronsLeft from '@lucide/svelte/icons/chevrons-left';
	import ChevronsRight from '@lucide/svelte/icons/chevrons-right';
	import { tick, type Component } from 'svelte';
	import { buttonVariants } from '../button/index.ts';
	import * as Select from '../select/index.ts';
	import { uiText } from '../text/uiText.svelte.ts';
	import {
		buildPageList,
		buildPageRange,
		clampPageIndex,
		countPages,
		type PaginationState
	} from './pagination.ts';

	interface Props {
		pagination: PaginationState;
		/** Rows across all pages (top-level rows in a tree). */
		total: number;
		/** Choices for "rows per page"; leave out for a list whose page size is fixed. */
		pageSizes?: number[];
		onchange: (next: PaginationState) => void;
	}

	let { pagination, total, pageSizes = [], onchange }: Props = $props();

	const pageCount = $derived(countPages(total, pagination.pageSize));
	const current = $derived(clampPageIndex(pagination.pageIndex, total, pagination.pageSize));
	const range = $derived(buildPageRange(pagination, total));
	const pages = $derived(buildPageList(current, pageCount));
	const sizes = $derived(
		[...new Set([...pageSizes, pagination.pageSize])].sort((a, b) => a - b).map(String)
	);

	let nav: HTMLElement | undefined = $state();

	async function goTo(pageIndex: number): Promise<void> {
		if (pageIndex === current || pageIndex < 0 || pageIndex >= pageCount) return;
		onchange({ ...pagination, pageIndex });
		await tick();
		// The pressed number can drop out of the list (it turns into a gap): keep the keyboard
		// user in the pager, on the page now shown, instead of losing focus to the body.
		if (nav && !nav.contains(document.activeElement)) {
			nav.querySelector<HTMLElement>('[aria-current="page"]')?.focus();
		}
	}
	// A new page size starts again at the first page, as a sort or a filter does.
	const setSize = (size: string) => onchange({ pageIndex: 0, pageSize: Number(size) });
	const iconButton = buttonVariants({ variant: 'ghost', size: 'icon-sm' });
</script>

<!-- aria-disabled, not disabled: the button pressed to reach the last page keeps its focus
	 (GitHub / Primer pagination do the same); goTo ignores it. -->
{#snippet step(label: string, Icon: Component, target: number, disabled: boolean)}
	<button
		type="button"
		class="{iconButton} aria-disabled:cursor-not-allowed aria-disabled:opacity-50"
		aria-label={label}
		aria-disabled={disabled}
		onclick={() => !disabled && goTo(target)}
	>
		<Icon />
	</button>
{/snippet}

<nav
	bind:this={nav}
	aria-label={uiText.current.pagination}
	class="flex flex-wrap items-center justify-between gap-2 px-1 pt-2 text-sm text-muted"
>
	<span data-testid="dt-page-range" aria-live="polite">
		{uiText.current.showingRange(range.from, range.to, total)}
	</span>
	<div class="flex flex-wrap items-center gap-1">
		{#if pageSizes.length > 0}
			<span class="mr-1 hidden sm:inline" aria-hidden="true">{uiText.current.rowsPerPage}</span>
			<Select.Root type="single" value={String(pagination.pageSize)} onValueChange={setSize}>
				<Select.Trigger size="sm" aria-label={uiText.current.rowsPerPage} class="mr-2 w-20">
					{pagination.pageSize}
				</Select.Trigger>
				<Select.Content>
					{#each sizes as size (size)}
						<Select.Item value={size} label={size} />
					{/each}
				</Select.Content>
			</Select.Root>
		{/if}
		{@render step(uiText.current.firstPage, ChevronsLeft, 0, current === 0)}
		{@render step(uiText.current.previousPage, ChevronLeft, current - 1, current === 0)}
		{#each pages as entry, position (entry === 'gap' ? `gap-${position}` : entry)}
			{#if entry === 'gap'}
				<span class="px-1" aria-hidden="true">…</span>
			{:else}
				<button
					type="button"
					class={buttonVariants({
						variant: entry === current ? 'outline' : 'ghost',
						size: 'icon-sm'
					})}
					aria-label={uiText.current.page(entry + 1)}
					aria-current={entry === current ? 'page' : undefined}
					onclick={() => goTo(entry)}
				>
					{entry + 1}
				</button>
			{/if}
		{/each}
		{@render step(uiText.current.nextPage, ChevronRight, current + 1, current >= pageCount - 1)}
		{@render step(uiText.current.lastPage, ChevronsRight, pageCount - 1, current >= pageCount - 1)}
	</div>
</nav>
