<script lang="ts">
	import type { Message } from '#lib/api/generated/chat/model/index.ts';
	import { formatTime } from '#lib/core/i18n/format.ts';
	import { m } from '#lib/core/i18n/locale.ts';
	import { PersonAvatar } from '#lib/entities/person/index.ts';

	interface Props {
		message: Message;
		isMine: boolean;
	}

	let { message, isMine }: Props = $props();

	// Media has no text of its own; the words come from messages/ like every other label.
	const body = $derived.by(() => {
		if (message.kind === 'image') return m.chat_preview_image();
		if (message.kind === 'file') return m.chat_preview_file();
		return message.text ?? '';
	});
	const time = $derived(formatTime(new Date(message.sentAt)));
</script>

{#if isMine}
	<div class="ml-auto flex max-w-[86%] flex-col items-end gap-0.5">
		<div
			class="rounded-2xl rounded-br-sm bg-accent px-3 py-2 break-words whitespace-pre-wrap text-accent-foreground"
		>
			{body}
		</div>
		<span class="text-xs text-muted">{time}</span>
	</div>
{:else}
	<div class="flex max-w-[86%] gap-2">
		<PersonAvatar person={message.sender} size="sm" />
		<div class="flex min-w-0 flex-col gap-0.5">
			<span class="text-xs text-muted">{message.sender.displayName} · {time}</span>
			<div
				class="rounded-2xl rounded-tl-sm bg-default px-3 py-2 break-words whitespace-pre-wrap text-foreground"
			>
				{body}
			</div>
		</div>
	</div>
{/if}
