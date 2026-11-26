<script lang="ts">
	import * as AlertDialog from '../alert-dialog/index.ts';
	import { uiText } from '../text/uiText.svelte.ts';
	import { confirmQueue } from './confirmQueue.svelte.ts';

	const request = $derived(confirmQueue.current);
</script>

<!-- Mount once at the app root. Esc and a click outside count as "cancel". -->
<AlertDialog.Root
	open={request !== null}
	onOpenChange={(open) => {
		if (!open) confirmQueue.settle(false);
	}}
>
	<AlertDialog.Content>
		{#if request}
			<AlertDialog.Header>
				<AlertDialog.Title>{request.title}</AlertDialog.Title>
				{#if request.description}
					<AlertDialog.Description>{request.description}</AlertDialog.Description>
				{/if}
			</AlertDialog.Header>
			<AlertDialog.Footer>
				<AlertDialog.Cancel onclick={() => confirmQueue.settle(false)}>
					{request.cancelLabel ?? uiText.current.cancel}
				</AlertDialog.Cancel>
				<AlertDialog.Action
					variant={request.tone === 'danger' ? 'destructive' : 'default'}
					onclick={() => confirmQueue.settle(true)}
				>
					{request.confirmLabel ?? uiText.current.confirm}
				</AlertDialog.Action>
			</AlertDialog.Footer>
		{/if}
	</AlertDialog.Content>
</AlertDialog.Root>
