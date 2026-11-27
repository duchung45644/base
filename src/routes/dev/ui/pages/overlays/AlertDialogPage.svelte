<script lang="ts">
	import { buttonVariants } from '@eiol/ui/button';
	import * as AlertDialog from '@eiol/ui/alert-dialog';
	import Example from '../../catalog/Example.svelte';

	let answer = $state('—');
</script>

<Example title="Destructive question">
	<AlertDialog.Root>
		<AlertDialog.Trigger class={buttonVariants({ variant: 'destructive' })}>
			Delete project
		</AlertDialog.Trigger>
		<AlertDialog.Content>
			<AlertDialog.Header>
				<AlertDialog.Title>Delete this project?</AlertDialog.Title>
				<AlertDialog.Description>Its 42 tasks go to the trash for 30 days.</AlertDialog.Description>
			</AlertDialog.Header>
			<AlertDialog.Footer>
				<AlertDialog.Cancel onclick={() => (answer = 'cancelled')}>Cancel</AlertDialog.Cancel>
				<AlertDialog.Action
					class={buttonVariants({ variant: 'destructive' })}
					onclick={() => (answer = 'deleted')}
				>
					Delete
				</AlertDialog.Action>
			</AlertDialog.Footer>
		</AlertDialog.Content>
	</AlertDialog.Root>
	<span class="text-sm text-muted-foreground">Answer: {answer}</span>
</Example>

<p class="text-sm text-muted-foreground">
	In a screen, prefer <code>await confirm({'{…}'})</code> — the same dialog as a function call.
</p>
