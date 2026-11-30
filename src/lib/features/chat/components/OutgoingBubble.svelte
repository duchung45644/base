<script lang="ts">
	import { m } from '#lib/core/i18n/locale.ts';
	import { Button } from '@eiol/ui/button';
	import type { OutgoingMessage } from '../model/messageTimeline.ts';

	interface Props {
		outgoing: OutgoingMessage;
		onRetry: () => void;
	}

	let { outgoing, onRetry }: Props = $props();
</script>

<div class="ml-auto flex max-w-[86%] flex-col items-end gap-0.5">
	{#if outgoing.status === 'sending'}
		<div
			class="rounded-2xl rounded-br-sm bg-accent px-3 py-2 break-words whitespace-pre-wrap text-accent-foreground opacity-70"
		>
			{outgoing.text}
		</div>
		<div role="status" class="text-xs text-muted">{m.chat_outgoing_sending()}</div>
	{:else}
		<div
			class="rounded-2xl rounded-br-sm border border-danger bg-surface px-3 py-2 break-words whitespace-pre-wrap text-foreground"
		>
			{outgoing.text}
		</div>
		<div role="status" class="flex items-center gap-2 text-xs text-danger">
			<span>{m.chat_outgoing_failed()}</span>
			<Button variant="outline" size="sm" onclick={onRetry}>{m.chat_list_retry()}</Button>
		</div>
	{/if}
</div>
