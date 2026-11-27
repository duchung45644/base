<script lang="ts">
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import { CATALOG_GROUPS, GROUP_TITLES, type CatalogEntry } from '../catalog.ts';

	let { entries }: { entries: CatalogEntry[] } = $props();

	const groups = $derived(
		CATALOG_GROUPS.map((group) => ({
			group,
			items: entries.filter((item) => item.group === group)
		})).filter(({ items }) => items.length > 0)
	);
</script>

<nav aria-label="Components" class="grid content-start gap-5 p-4">
	<a href={resolve('/dev/ui')} class="text-sm font-semibold">@eiol/ui</a>
	{#each groups as { group, items } (group)}
		<div class="grid gap-1">
			<h2 class="px-2 text-xs font-medium text-muted-foreground">{GROUP_TITLES[group]}</h2>
			<ul class="grid gap-0.5">
				{#each items as item (item.id)}
					{@const href = resolve('/dev/ui/[group]/[name]', { group, name: item.id })}
					<li>
						<a
							{href}
							aria-current={page.url.pathname === href ? 'page' : undefined}
							class="block rounded-md px-2 py-1 text-sm hover:bg-accent aria-[current=page]:bg-accent aria-[current=page]:font-medium"
						>
							{item.title}
						</a>
					</li>
				{/each}
			</ul>
		</div>
	{:else}
		<p class="px-2 text-sm text-muted-foreground">No component matches.</p>
	{/each}
</nav>
