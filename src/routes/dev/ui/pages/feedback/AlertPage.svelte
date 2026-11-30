<script lang="ts">
	import CircleAlert from '@lucide/svelte/icons/circle-alert';
	import Info from '@lucide/svelte/icons/info';
	import * as Alert from '@eiol/ui/alert';
	import Example from '../../catalog/Example.svelte';
</script>

<Example title="Information">
	<Alert.Root class="w-full">
		<Info />
		<Alert.Title>Task moved</Alert.Title>
		<Alert.Description>The task is now in the Board view.</Alert.Description>
	</Alert.Root>
</Example>

<Example title="Error">
	<Alert.Root variant="destructive" class="w-full">
		<CircleAlert />
		<Alert.Title>Could not save the task</Alert.Title>
		<Alert.Description>Your text is kept; try again.</Alert.Description>
	</Alert.Root>
</Example>
