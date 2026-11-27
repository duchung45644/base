<script lang="ts">
	import type { Snippet } from 'svelte';

	// The knobs of a catalog page: change a prop, see the preview change.
	let { preview, children }: { preview: Snippet; children: Snippet } = $props();
</script>

<section class="grid gap-3" aria-label="Playground">
	<h2 class="text-sm font-semibold text-muted-foreground">Playground</h2>
	<div class="grid gap-4 rounded-lg border border-border md:grid-cols-[1fr_16rem]">
		<div class="flex min-h-32 items-center justify-center p-6">{@render preview()}</div>
		<div class="grid content-start gap-4 border-t border-border p-4 md:border-t-0 md:border-l">
			{@render children()}
		</div>
	</div>
</section>
