<script lang="ts">
	import * as ToggleGroup from '@eiol/ui/toggle-group';
	import Example from '../../catalog/Example.svelte';

	let view = $state('list');
	let formats = $state<string[]>(['bold']);
</script>

<Example title="One view">
	<ToggleGroup.Root type="single" bind:value={view} aria-label="Task view">
		<ToggleGroup.Item value="list">List</ToggleGroup.Item>
		<ToggleGroup.Item value="board">Board</ToggleGroup.Item>
		<ToggleGroup.Item value="plan">Plan</ToggleGroup.Item>
	</ToggleGroup.Root>
	<span class="text-sm text-muted">View: {view || 'none'}</span>
</Example>

<Example title="Several options">
	<ToggleGroup.Root type="multiple" bind:value={formats} aria-label="Text style">
		<ToggleGroup.Item value="bold">Bold</ToggleGroup.Item>
		<ToggleGroup.Item value="italic">Italic</ToggleGroup.Item>
	</ToggleGroup.Root>
	<span class="text-sm text-muted">Selected: {formats.join(', ') || 'none'}</span>
</Example>
