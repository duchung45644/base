<script lang="ts">
	import type { Snippet } from 'svelte';

	// One titled box of live examples on a catalog page.
	let { title, children }: { title: string; children: Snippet } = $props();
</script>

<section class="grid gap-3">
	<h2 class="text-sm font-semibold text-muted-foreground">{title}</h2>
	<div class="flex flex-wrap items-center gap-3 rounded-lg border border-border p-4">
		{@render children()}
	</div>
</section>
