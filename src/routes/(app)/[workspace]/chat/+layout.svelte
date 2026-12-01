<script lang="ts">
	import { page } from '$app/state';
	import chatBackground from '#lib/assets/app/chat-bg.webp';
	import { m } from '#lib/core/i18n/locale.ts';
	import { ConversationList } from '#lib/features/chat/index.ts';
	import type { LayoutProps } from './$types';

	let { children }: LayoutProps = $props();

	// On a phone the open conversation takes the whole screen; the list comes back with the arrow.
	const open = $derived(Boolean(page.params.conversationId));
</script>

<!-- Full height beside the sidebar: the white list on the left, the open conversation (on the
     chat picture, under a light veil as in the old app) beside it. -->
<div class="flex h-dvh">
	<aside
		aria-label={m.chat_list_label()}
		class="{open
			? 'hidden md:flex'
			: 'flex'} w-full flex-col border-e border-border bg-surface md:w-80 md:shrink-0"
	>
		<ConversationList />
	</aside>
	<div
		class="min-w-0 flex-1 bg-[linear-gradient(color-mix(in_oklab,var(--surface-secondary)_10%,transparent),color-mix(in_oklab,var(--surface-secondary)_72%,transparent)),var(--chat-bg)] bg-cover bg-center {open
			? 'block'
			: 'hidden md:block'}"
		style="--chat-bg: url({chatBackground});"
	>
		{@render children()}
	</div>
</div>
