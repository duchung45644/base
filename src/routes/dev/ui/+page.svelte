<script lang="ts">
	import { resolve } from '$app/paths';
	import * as Card from '@eiol/ui/card';
	import { CATALOG, CATALOG_GROUPS, GROUP_TITLES } from './catalog.ts';
</script>

<svelte:head><title>@eiol/ui catalog</title></svelte:head>

<header class="grid gap-2">
	<h1 class="text-2xl font-semibold">@eiol/ui catalog</h1>
	<p class="text-muted-foreground">
		Every part of the design system, one page each, to look at and try. A component added to
		packages/ui without a page here fails the unit tests.
	</p>
</header>

{#each CATALOG_GROUPS as group (group)}
	<section class="grid gap-3" aria-labelledby="group-{group}">
		<h2 id="group-{group}" class="text-lg font-semibold">{GROUP_TITLES[group]}</h2>
		<ul class="grid gap-3 sm:grid-cols-2 lg:grid-cols-3" data-testid="catalog-index">
			{#each CATALOG.filter((item) => item.group === group) as item (item.id)}
				<li>
					<a
						href={resolve('/dev/ui/[group]/[name]', { group, name: item.id })}
						class="block h-full"
					>
						<Card.Root class="h-full transition-colors hover:bg-accent">
							<Card.Header>
								<Card.Title>{item.title}</Card.Title>
								<Card.Description>{item.description}</Card.Description>
							</Card.Header>
						</Card.Root>
					</a>
				</li>
			{/each}
		</ul>
	</section>
{/each}
