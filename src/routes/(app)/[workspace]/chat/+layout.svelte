<script lang="ts">
	import { page } from '$app/state';
	import { m } from '#lib/core/i18n/locale.ts';
	import { ConversationList } from '#lib/features/chat/index.ts';
	import type { LayoutProps } from './$types';

	let { children }: LayoutProps = $props();

	// On a phone the open conversation takes the whole screen; the list comes back with the arrow.
	const open = $derived(Boolean(page.params.conversationId));
</script>

<!-- Full width, under the shell's header: the list on the left, the open conversation beside it. -->
<div class="flex h-[calc(100dvh-3.25rem)]">
	<aside
		aria-label={m.chat_list_label()}
		class="{open
			? 'hidden md:flex'
			: 'flex'} w-full flex-col border-r border-border md:w-80 md:shrink-0"
	>
		<ConversationList />
	</aside>
	<div class="min-w-0 flex-1 {open ? 'block' : 'hidden md:block'}">{@render children()}</div>
</div>
