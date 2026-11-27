<script lang="ts">
	import ClientPagedSection from './sections/ClientPagedSection.svelte';
	import DialogsSection from './sections/DialogsSection.svelte';
	import ServerTableSection from './sections/ServerTableSection.svelte';
	import TableSection from './sections/TableSection.svelte';
	import TreeTableSection from './sections/TreeTableSection.svelte';
	import { tick } from 'svelte';

	// Unmounting, then mounting the table again stands in for a page reload: the layout must
	// come back from the store. Two steps, as a reload: the old table is gone (and has written
	// its pending save) before the new one reads.
	let mounted = $state(true);
	async function simulateReload(): Promise<void> {
		mounted = false;
		await tick();
		mounted = true;
	}
</script>

<!-- Dev-only workbench: its labels are for developers, so they are not in messages/. -->
<main class="mx-auto grid max-w-4xl gap-10 p-6">
	<h1 class="text-2xl font-semibold">UI workbench</h1>
	<DialogsSection />
	<button type="button" class="justify-self-start text-sm underline" onclick={simulateReload}>
		Simulate reload
	</button>
	{#if mounted}
		<TableSection />
	{/if}
	<TreeTableSection />
	<ClientPagedSection />
	<ServerTableSection />
</main>
