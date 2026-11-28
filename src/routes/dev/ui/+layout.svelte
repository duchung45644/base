<script lang="ts">
	import Search from '@lucide/svelte/icons/search';
	import { Input } from '@eiol/ui/input';
	import { filterCatalog } from './catalog.ts';
	import CatalogSidebar from './catalog/CatalogSidebar.svelte';
	import LanguageSwitch from './catalog/LanguageSwitch.svelte';
	import ThemePicker from './catalog/themes/ThemePicker.svelte';
	import ThemeToggle from './catalog/ThemeToggle.svelte';
	import type { LayoutProps } from './$types';

	// Dev-only catalog: its labels are for developers, so they are not in messages/.
	let { children }: LayoutProps = $props();
	let query = $state('');
	const entries = $derived(filterCatalog(query));
</script>

<div class="grid min-h-dvh grid-rows-[auto_1fr] bg-background text-foreground">
	<header
		class="sticky top-0 z-10 flex flex-wrap items-center gap-3 border-b border-border bg-background px-4 py-2"
	>
		<span class="font-semibold">UI catalog</span>
		<label class="relative ml-auto w-full max-w-64">
			<Search class="absolute top-1/2 left-2 size-4 -translate-y-1/2 text-muted-foreground" />
			<Input type="search" placeholder="Search components" bind:value={query} class="h-8 pl-8" />
		</label>
		<ThemePicker />
		<ThemeToggle />
		<LanguageSwitch />
	</header>
	<div class="grid md:grid-cols-[14rem_1fr]">
		<aside
			class="border-border md:sticky md:top-12 md:h-[calc(100dvh-3rem)] md:overflow-y-auto md:border-r"
		>
			<CatalogSidebar {entries} />
		</aside>
		<main class="min-w-0 p-6">
			<div class="mx-auto grid max-w-5xl gap-8">{@render children()}</div>
		</main>
	</div>
</div>
