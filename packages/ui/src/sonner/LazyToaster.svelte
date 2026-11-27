<script lang="ts">
	import LazyHost from '../lazy/LazyHost.svelte';
	import { toasterDemand } from './toast.svelte.ts';
</script>

<!-- A toast raised before the Toaster arrives waits in svelte-sonner's store and shows once it mounts. -->
<LazyHost demand={toasterDemand.count} load={() => import('./sonner.svelte')} />
