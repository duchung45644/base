<script lang="ts">
	import { Toggle } from '@eiol/ui/toggle';
	import Example from '../../catalog/Example.svelte';

	let hideDone = $state(false);
	let isCompact = $state(true);
</script>

<Example title="Hide done">
	<Toggle bind:pressed={hideDone} aria-label="Hide done">Hide done</Toggle>
	<span class="text-sm text-muted">Hide done: {hideDone ? 'on' : 'off'}</span>
</Example>

<Example title="Outline">
	<Toggle variant="outline" bind:pressed={isCompact} aria-label="Compact rows">Compact rows</Toggle>
	<span class="text-sm text-muted">Compact rows: {isCompact ? 'on' : 'off'}</span>
</Example>
