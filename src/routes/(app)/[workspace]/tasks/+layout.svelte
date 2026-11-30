<script lang="ts">
	import type { LayoutProps } from './$types';

	let { children }: LayoutProps = $props();
</script>

<!-- The task screens' column grid; the (app) shell leaves width to each area (chat is full width). -->
<main class="mx-auto grid max-w-3xl gap-4 p-4 md:grid-cols-2">
	{@render children()}
</main>
