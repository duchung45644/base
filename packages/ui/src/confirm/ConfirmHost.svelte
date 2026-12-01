<script lang="ts">
	import CircleHelpIcon from '@lucide/svelte/icons/circle-help';
	import TriangleAlertIcon from '@lucide/svelte/icons/triangle-alert';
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
			<AlertDialog.Header
				class="flex flex-col items-center text-center sm:group-data-[size=default]/alert-dialog-content:place-items-center sm:group-data-[size=default]/alert-dialog-content:items-center sm:group-data-[size=default]/alert-dialog-content:text-center"
			>
				<!-- The question's icon: a warning tint when it is destructive, the accent otherwise. -->
				<AlertDialog.Media
					class={request.tone === 'danger'
						? 'size-12 rounded-full bg-danger/10 text-danger'
						: 'size-12 rounded-full bg-accent/10 text-accent'}
				>
					{#if request.tone === 'danger'}
						<TriangleAlertIcon aria-hidden="true" />
					{:else}
						<CircleHelpIcon aria-hidden="true" />
					{/if}
				</AlertDialog.Media>
				<AlertDialog.Title>{request.title}</AlertDialog.Title>
				{#if request.description}
					<AlertDialog.Description>{request.description}</AlertDialog.Description>
				{/if}
			</AlertDialog.Header>
			<AlertDialog.Footer class="sm:justify-center">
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
