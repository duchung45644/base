<script lang="ts">
	import FileIcon from '@lucide/svelte/icons/file';
	import ImageIcon from '@lucide/svelte/icons/image';
	import MicIcon from '@lucide/svelte/icons/mic';
	import PhoneIcon from '@lucide/svelte/icons/phone';
	import VideoIcon from '@lucide/svelte/icons/video';
	import type { Conversation } from '#lib/api/generated/chat/model/index.ts';
	import { m } from '#lib/core/i18n/locale.ts';
	import { session } from '#lib/core/session/session.svelte.ts';
	import { describePreviewIcon, describePreviewPrefix } from '../../model/conversationList.ts';

	// The line under the title: a draft wins, then the last message with a small icon for its kind
	// (a missed call is red). Texts come from the app: the server sends only data.
	interface Props {
		conversation: Conversation;
		draft: string;
		isUnread: boolean;
	}

	let { conversation, draft, isUnread }: Props = $props();

	const ICONS = {
		image: ImageIcon,
		file: FileIcon,
		voice: MicIcon,
		'call-audio': PhoneIcon,
		'call-video': VideoIcon
	} as const;

	const shape = $derived(describePreviewIcon(conversation.lastMessage));
	const Icon = $derived(shape.icon ? ICONS[shape.icon] : null);

	const text = $derived.by(() => {
		if (draft) return draft;
		const message = conversation.lastMessage;
		if (!message) return '';

		let attribution = '';
		const prefix = describePreviewPrefix(conversation, session.claims?.userId ?? null);
		if (prefix?.kind === 'you') attribution = `${m.chat_you_prefix()} `;
		else if (prefix?.kind === 'sender') attribution = `${prefix.name}: `;

		switch (message.kind) {
			case 'text':
				return `${attribution}${message.text ?? ''}`;
			case 'image':
				return `${attribution}${m.chat_preview_image()}`;
			case 'file':
				return `${attribution}${m.chat_preview_file()}`;
			case 'voice':
				return `${attribution}${m.chat_preview_voice()}`;
			case 'call': {
				const isVideo = message.call?.kind === 'video';
				if (message.call?.isMissed) {
					return isVideo ? m.chat_preview_call_missed_video() : m.chat_preview_call_missed_audio();
				}
				return isVideo ? m.chat_preview_call_video() : m.chat_preview_call_audio();
			}
			case 'system': {
				const name = message.systemEvent?.target?.displayName ?? '';
				switch (message.systemEvent?.type) {
					case 'created':
						return m.chat_system_created();
					case 'renamed':
						return m.chat_system_renamed();
					case 'memberAdded':
						return m.chat_system_member_added({ name });
					case 'memberRemoved':
						return m.chat_system_member_removed({ name });
					case 'memberLeft':
						return m.chat_system_member_left({ name });
					default:
						return '';
				}
			}
		}
	});

	const colour = $derived(
		shape.isMissedCall ? 'text-danger' : isUnread ? 'font-medium text-foreground' : 'text-muted'
	);
</script>

<span class="flex min-w-0 flex-1 items-center gap-1.5 text-sm {colour}">
	{#if Icon && !draft}<Icon class="size-3.5 shrink-0" aria-hidden="true" />{/if}
	<span class="min-w-0 flex-1 truncate">{text}</span>
</span>
