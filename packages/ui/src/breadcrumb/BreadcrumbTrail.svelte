<script lang="ts">
	// A breadcrumb from a list of levels. The parts (Breadcrumb.Root, .Item…) stay available for a
	// trail that needs custom content; this covers the usual case, including the fold into "…".
	import MoreHorizontalIcon from '@lucide/svelte/icons/more-horizontal';
	import { buttonVariants } from '../button/index.ts';
	import * as DropdownMenu from '../dropdown-menu/index.ts';
	import { uiText } from '../text/uiText.svelte.ts';
	import { buildBreadcrumbView, type BreadcrumbTrailItem } from './breadcrumbTrail.ts';
	import Item from './breadcrumb-item.svelte';
	import Link from './breadcrumb-link.svelte';
	import List from './breadcrumb-list.svelte';
	import Page from './breadcrumb-page.svelte';
	import Separator from './breadcrumb-separator.svelte';
	import Root from './breadcrumb.svelte';

	interface Props {
		items: readonly BreadcrumbTrailItem[];
		/** Slots on screen before the middle folds into "…" (the "…" counts as one). */
		maxItems?: number;
		class?: string;
	}

	let { items, maxItems = 4, class: className }: Props = $props();

	const view = $derived(buildBreadcrumbView(items, maxItems));
	const lastIndex = $derived(items.length - 1);
</script>

{#snippet level(item: BreadcrumbTrailItem, isLast: boolean)}
	<Item>
		{#if isLast || !item.href}
			<Page class="max-w-48 truncate">{item.label}</Page>
		{:else}
			<Link href={item.href} class="max-w-48 truncate">{item.label}</Link>
		{/if}
	</Item>
{/snippet}

<Root class={className}>
	<List>
		{#each view.head as item, index (index)}
			{@render level(item, index === lastIndex)}
			{#if index < lastIndex}<Separator />{/if}
		{/each}
		{#if view.hidden.length > 0}
			<Item>
				<DropdownMenu.Root>
					<DropdownMenu.Trigger
						class={buttonVariants({ variant: 'ghost', size: 'icon-xs' })}
						aria-label={uiText.current.showHiddenPath}
					>
						<MoreHorizontalIcon />
					</DropdownMenu.Trigger>
					<DropdownMenu.Content align="start">
						{#each view.hidden as item, index (index)}
							<DropdownMenu.Item>
								{#snippet child({ props })}
									<a {...props} href={item.href}>{item.label}</a>
								{/snippet}
							</DropdownMenu.Item>
						{/each}
					</DropdownMenu.Content>
				</DropdownMenu.Root>
			</Item>
			<Separator />
		{/if}
		{#each view.tail as item, index (index)}
			{@render level(item, index === view.tail.length - 1)}
			{#if index < view.tail.length - 1}<Separator />{/if}
		{/each}
	</List>
</Root>
