<script lang="ts">
	import { tick } from 'svelte';
	import TableSection from '../../sections/TableSection.svelte';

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

<!-- Dev-only catalog: its labels are for developers, so they are not in messages/. -->
<button type="button" class="justify-self-start text-sm underline" onclick={simulateReload}>
	Simulate reload
</button>
{#if mounted}
	<TableSection />
{/if}
