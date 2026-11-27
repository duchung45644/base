<script lang="ts">
	// The usual empty screen: an icon, what is missing, why or what to do, and at most one primary
	// action (GitHub's "blankslate", Linear's empty views). The Empty.* parts stay for other shapes.
	import type { Component, Snippet } from 'svelte';
	import { cn } from '../cn/index.ts';
	import Content from './empty-content.svelte';
	import Description from './empty-description.svelte';
	import Header from './empty-header.svelte';
	import Media from './empty-media.svelte';
	import Title from './empty-title.svelte';
	import Root from './empty.svelte';

	interface Props {
		title: string;
		description?: string;
		/** A Lucide icon component, shown in a muted tile. */
		icon?: Component;
		/** The primary action (one button), and any secondary link under it. */
		action?: Snippet;
		/** compact: inside a table or a panel, where the full padding would push content away. */
		size?: 'default' | 'compact';
		class?: string;
	}

	let {
		title,
		description,
		icon: Icon,
		action,
		size = 'default',
		class: className
	}: Props = $props();
</script>

<Root data-size={size} class={cn(size === 'compact' && 'gap-3 p-6', className)}>
	<Header>
		{#if Icon}
			<Media variant="icon"><Icon aria-hidden="true" /></Media>
		{/if}
		<Title class={cn(size === 'compact' && 'text-base')}>{title}</Title>
		{#if description}<Description>{description}</Description>{/if}
	</Header>
	{#if action}<Content>{@render action()}</Content>{/if}
</Root>
