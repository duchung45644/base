<script lang="ts">
	import type { Snippet } from 'svelte';
	import { Button } from '../button/index.ts';
	import { confirm } from '../confirm/confirmQueue.svelte.ts';
	import * as Dialog from '../dialog/index.ts';
	import { uiText } from '../text/uiText.svelte.ts';

	interface Props {
		open: boolean;
		title: string;
		description?: string;
		/** True while the form holds changes not yet saved: closing then asks first. */
		dirty?: boolean;
		/** True while saving: buttons disabled, closing refused. */
		submitting?: boolean;
		submitLabel?: string;
		/** Called on submit (button or Enter). Close the dialog yourself when it succeeds. */
		onsubmit: () => void | Promise<void>;
		children: Snippet;
		class?: string;
	}

	let {
		open = $bindable(),
		title,
		description,
		dirty = false,
		submitting = false,
		submitLabel,
		onsubmit,
		children,
		class: className
	}: Props = $props();

	/** Every way out (Esc, ×, click outside, Cancel) comes here. */
	async function requestClose(): Promise<void> {
		if (submitting) return;
		if (dirty) {
			const text = uiText.current;
			const leave = await confirm({
				title: text.discardChangesTitle,
				description: text.discardChangesDescription,
				confirmLabel: text.discard,
				cancelLabel: text.keepEditing,
				tone: 'danger'
			});
			if (!leave) return;
		}
		open = false;
	}

	function handleSubmit(event: SubmitEvent): void {
		event.preventDefault();
		if (!submitting) void onsubmit();
	}
</script>

<Dialog.Root bind:open={() => open, (next) => (next ? (open = true) : void requestClose())}>
	<Dialog.Content class={className}>
		<form class="grid gap-6" onsubmit={handleSubmit}>
			<Dialog.Header>
				<Dialog.Title>{title}</Dialog.Title>
				{#if description}<Dialog.Description>{description}</Dialog.Description>{/if}
			</Dialog.Header>

			{@render children()}

			<Dialog.Footer>
				<Button variant="outline" disabled={submitting} onclick={() => void requestClose()}>
					{uiText.current.cancel}
				</Button>
				<Button type="submit" disabled={submitting}>{submitLabel ?? uiText.current.save}</Button>
			</Dialog.Footer>
		</form>
	</Dialog.Content>
</Dialog.Root>
