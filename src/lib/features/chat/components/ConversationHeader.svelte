<script lang="ts">
	import ChevronLeft from '@lucide/svelte/icons/chevron-left';
	import UsersIcon from '@lucide/svelte/icons/users';
	import { resolve } from '$app/paths';
	import type { Conversation } from '#lib/api/generated/chat/model/index.ts';
	import { m } from '#lib/core/i18n/locale.ts';
	import { getWorkspace } from '#lib/core/session/session.svelte.ts';
	import ConversationHeaderActions from './ConversationHeaderActions.svelte';
	import RowAvatar from './row/RowAvatar.svelte';

	let { conversation }: { conversation: Conversation } = $props();

	const listHref = $derived(resolve('/(app)/[workspace]/chat', { workspace: getWorkspace() }));
</script>

<div
	class="flex h-[68px] shrink-0 items-center gap-2.5 border-b border-border bg-surface px-2 md:px-[18px]"
>
	<a
		href={listHref}
		aria-label={m.chat_back_to_list()}
		class="inline-flex size-11 items-center justify-center md:hidden"
	>
		<ChevronLeft class="size-5" aria-hidden="true" />
	</a>
	<RowAvatar {conversation} sizeClass="size-11" />
	<div class="min-w-0">
		<h1 class="truncate text-[15px] leading-5 font-bold">{conversation.name}</h1>
		<!-- A person's role says more than a head count, so it wins in a one-to-one chat. -->
		{#if conversation.roleLabel}
			<p class="mt-0.5 truncate text-[12.5px] text-muted">{conversation.roleLabel}</p>
		{:else if conversation.memberCount !== undefined}
			<p class="mt-0.5 flex items-center gap-1 text-[12.5px] text-muted">
				<UsersIcon class="size-3.5" aria-hidden="true" />
				{m.chat_members_count({ count: conversation.memberCount })}
			</p>
		{/if}
	</div>
	<ConversationHeaderActions />
</div>
