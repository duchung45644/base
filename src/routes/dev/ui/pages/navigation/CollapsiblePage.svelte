<script lang="ts">
	import * as Collapsible from '@eiol/ui/collapsible';
	import Example from '../../catalog/Example.svelte';

	let isOpen = $state(false);
</script>

<Example title="Subtasks">
	<Collapsible.Root class="w-full">
		<Collapsible.Trigger>Subtasks (3)</Collapsible.Trigger>
		<Collapsible.Content>
			<ul class="mt-2 grid gap-1 pl-4 text-sm text-muted">
				<li>Draft the brief</li>
				<li>Review with the team</li>
				<li>Publish the result</li>
			</ul>
		</Collapsible.Content>
	</Collapsible.Root>
</Example>

<Example title="Bound state">
	<Collapsible.Root bind:open={isOpen} class="w-full">
		<Collapsible.Trigger>Details</Collapsible.Trigger>
		<Collapsible.Content>
			<p class="mt-2 text-sm text-muted">Due on Friday.</p>
		</Collapsible.Content>
	</Collapsible.Root>
	<span class="text-sm text-muted">Open: {isOpen ? 'yes' : 'no'}</span>
</Example>
