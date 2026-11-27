<script lang="ts">
	import * as Command from '@eiol/ui/command';
	import Example from '../../catalog/Example.svelte';

	// The searchable list Combobox is built on; also the base of a future command palette.
</script>

<Example title="Inline list">
	<Command.Root class="max-w-sm rounded-lg border border-border">
		<Command.Input placeholder="Type a command" />
		<Command.List>
			<Command.Empty>No results</Command.Empty>
			<Command.Group heading="Tasks">
				<Command.Item>New task</Command.Item>
				<Command.Item>Assign to me</Command.Item>
			</Command.Group>
			<Command.Separator />
			<Command.Group heading="Go to">
				<Command.Item>Inbox</Command.Item>
				<Command.Item>Calendar</Command.Item>
			</Command.Group>
		</Command.List>
	</Command.Root>
</Example>
