<script lang="ts">
	import * as Accordion from '@eiol/ui/accordion';
	import Example from '../../catalog/Example.svelte';
</script>

<Example title="FAQ, one answer at a time">
	<Accordion.Root
		type="single"
		collapsible
		class="w-full max-w-lg"
		aria-label="Frequently asked questions"
	>
		<Accordion.Item value="sync">
			<Accordion.Trigger>When is the workspace synced?</Accordion.Trigger>
			<Accordion.Content>
				Every change is saved when you leave the field. The list refreshes in the background.
			</Accordion.Content>
		</Accordion.Item>
		<Accordion.Item value="access">
			<Accordion.Trigger>Who can see my tasks?</Accordion.Trigger>
			<Accordion.Content>
				People in the workspace see tasks they are invited to. Private tasks stay yours.
			</Accordion.Content>
		</Accordion.Item>
		<Accordion.Item value="export">
			<Accordion.Trigger>Can I export my tasks?</Accordion.Trigger>
			<Accordion.Content>
				Open a list, choose Export, then pick CSV or JSON for the current view.
			</Accordion.Content>
		</Accordion.Item>
	</Accordion.Root>
</Example>

<Example title="Several panels can stay open">
	<Accordion.Root type="multiple" class="w-full max-w-lg" aria-label="Setup checks">
		<Accordion.Item value="profile">
			<Accordion.Trigger>Profile</Accordion.Trigger>
			<Accordion.Content>Add a name and a photo so teammates recognise you.</Accordion.Content>
		</Accordion.Item>
		<Accordion.Item value="notifications">
			<Accordion.Trigger>Notifications</Accordion.Trigger>
			<Accordion.Content>Pick which updates reach you by email.</Accordion.Content>
		</Accordion.Item>
	</Accordion.Root>
</Example>

<Example title="A disabled item keeps its question readable">
	<Accordion.Root type="single" collapsible class="w-full max-w-lg" aria-label="Archive state">
		<Accordion.Item value="active">
			<Accordion.Trigger>Active tasks</Accordion.Trigger>
			<Accordion.Content>These tasks are still being worked on.</Accordion.Content>
		</Accordion.Item>
		<Accordion.Item value="archived" disabled>
			<Accordion.Trigger>Archived tasks</Accordion.Trigger>
			<Accordion.Content>Restore a task before you can edit it.</Accordion.Content>
		</Accordion.Item>
	</Accordion.Root>
</Example>
