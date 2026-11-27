<script lang="ts">
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
	const Examples = $derived(data.Examples);
</script>

<svelte:head><title>{data.entry.title} · @eiol/ui</title></svelte:head>

<article class="grid gap-8">
	<header class="grid gap-2">
		<h1 class="text-2xl font-semibold">{data.entry.title}</h1>
		<p class="text-muted-foreground">{data.entry.description}</p>
		{#if data.entry.importLine}
			<pre class="overflow-x-auto rounded-md bg-muted px-3 py-2 text-xs"><code
					data-testid="import-line">{data.entry.importLine}</code
				></pre>
		{/if}
	</header>
	{#key data.entry.id}
		<Examples />
	{/key}
</article>
