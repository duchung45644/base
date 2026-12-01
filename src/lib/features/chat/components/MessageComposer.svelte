<script lang="ts">
	import Send from '@lucide/svelte/icons/send';
	import { m } from '#lib/core/i18n/locale.ts';
	import { Button } from '@eiol/ui/button';
	import { Textarea } from '@eiol/ui/textarea';
	import { drafts } from '../state/drafts.svelte.ts';

	interface Props {
		conversationId: string;
		onSend: (text: string) => void;
	}

	let { conversationId, onSend }: Props = $props();

	let value = $state('');
	let loadedFor = '';

	// Switching chats loads that chat's draft; after that every keystroke is saved as its draft.
	$effect(() => {
		const current = value;
		if (loadedFor !== conversationId) {
			loadedFor = conversationId;
			value = drafts.get(conversationId);
		} else {
			drafts.set(conversationId, current);
		}
	});

	// An IME is still building a Vietnamese word: Enter commits the candidate, not the message.
	function onKeydown(event: KeyboardEvent) {
		if (event.key !== 'Enter' || event.shiftKey || event.isComposing) return;
		event.preventDefault();
		submit();
	}

	function submit() {
		const text = value.trim();
		if (text === '') return;
		onSend(text);
		value = '';
	}

	function onSubmit(event: SubmitEvent) {
		event.preventDefault();
		submit();
	}
</script>

<form class="flex items-end gap-2 border-t border-border p-3" onsubmit={onSubmit}>
	<Textarea
		rows={1}
		maxlength={4000}
		bind:value
		onkeydown={onKeydown}
		aria-label={m.chat_composer_label()}
		placeholder={m.chat_composer_placeholder()}
		class="field-sizing-content max-h-32 min-h-11 flex-1 resize-none"
	/>
	<Button
		type="submit"
		size="icon"
		class="shrink-0"
		aria-label={m.chat_send()}
		disabled={value.trim() === ''}
	>
		<Send class="size-4" aria-hidden="true" />
	</Button>
</form>
