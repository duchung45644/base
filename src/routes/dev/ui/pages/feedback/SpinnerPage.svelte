<script lang="ts">
	import { Button } from '@eiol/ui/button';
	import { Spinner } from '@eiol/ui/spinner';
	import Example from '../../catalog/Example.svelte';
</script>

<Example title="On its own">
	<Spinner />
</Example>

<Example title="In a button">
	<Button disabled><Spinner /> Saving…</Button>
</Example>

<Example title="Next to a label">
	<div class="flex items-center gap-2 text-sm">
		<Spinner />
		Loading more tasks…
	</div>
</Example>
