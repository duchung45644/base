<script lang="ts">
	import type { Component, Snippet } from 'svelte';
	import { cn } from '../cn/index.ts';
	import type { GroupTone } from '../data-table/index.ts';
	import { GROUP_TONE_CLASSES } from '../data-table/tree/groupTone.ts';

	// One event per row, on a single line. The caller supplies icons, colours and the body slot:
	// a library must not know what a "task created" event means.
	export interface TimelineItem {
		id: string;
		title: string;
		meta?: string;
		icon?: Component;
		tone?: GroupTone;
	}

	interface Props {
		items: readonly TimelineItem[];
		/** Extra content under an item's title and meta, e.g. a changelog diff. */
		body?: Snippet<[TimelineItem]>;
		class?: string;
	}

	let { items, body, class: className }: Props = $props();
</script>

<ol class={cn('space-y-4', className)}>
	{#each items as item, index (item.id)}
		{@const Icon = item.icon}
		<li class="relative ps-9">
			{#if index < items.length - 1}
				<span class="absolute start-3 top-6 bottom-0 border-l border-border" aria-hidden="true"
				></span>
			{/if}
			<span
				class={cn(
					'absolute start-0 top-0 flex size-6 items-center justify-center rounded-full border border-border bg-default',
					Icon ? 'text-muted' : 'bg-foreground/10',
					!Icon && item.tone && GROUP_TONE_CLASSES[item.tone]
				)}
				aria-hidden="true"
			>
				{#if Icon}
					<Icon class="size-3.5" />
				{:else}
					<span class="size-2 rounded-full bg-current"></span>
				{/if}
			</span>
			<div class="text-sm leading-6 font-medium">{item.title}</div>
			{#if item.meta}<div class="text-xs text-muted">{item.meta}</div>{/if}
			{#if body}<div class="mt-1">{@render body(item)}</div>{/if}
		</li>
	{/each}
</ol>
