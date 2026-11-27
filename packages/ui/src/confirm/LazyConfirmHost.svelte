<script lang="ts">
	import LazyHost from '../lazy/LazyHost.svelte';
	import { confirmQueue } from './confirmQueue.svelte.ts';
</script>

<!-- A confirm() asked before the dialog arrives waits in confirmQueue and opens once it mounts. -->
<LazyHost demand={confirmQueue.asked} load={() => import('./ConfirmHost.svelte')} />
