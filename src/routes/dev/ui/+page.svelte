<script lang="ts">
	import ClientPagedSection from './sections/ClientPagedSection.svelte';
	import DialogsSection from './sections/DialogsSection.svelte';
	import ServerTableSection from './sections/ServerTableSection.svelte';
	import TableSection from './sections/TableSection.svelte';
	import TreeTableSection from './sections/TreeTableSection.svelte';
</script>

<!-- Dev-only workbench: its labels are for developers, so they are not in messages/. -->
<main class="mx-auto grid max-w-4xl gap-10 p-6">
	<h1 class="text-2xl font-semibold">UI workbench</h1>
	<DialogsSection />
	<TableSection />
	<TreeTableSection />
	<ClientPagedSection />
	<ServerTableSection />
</main>
