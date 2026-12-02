<script lang="ts">
	import type { Conversation } from '#lib/api/generated/chat/model/index.ts';
	import { m } from '#lib/core/i18n/locale.ts';
	import { PersonAvatar } from '#lib/entities/person/index.ts';

	// The picture of a conversation, with what is worth knowing before opening it: who it is (AI,
	// outside the workspace) and whether the person is online. The tag sits on the avatar's corner so
	// the title row keeps its width.
	let {
		conversation,
		sizeClass = 'size-[38px]'
	}: { conversation: Conversation; sizeClass?: string } = $props();

	const TAG_CLASS =
		'pointer-events-none absolute -top-1 -right-1.5 rounded-md bg-accent-soft px-1.5 py-px text-[10.5px] leading-tight font-bold text-accent ring-2 ring-surface';

	const pictures = $derived(conversation.memberAvatarUrls ?? []);
</script>

<span class="relative shrink-0 self-center">
	{#if conversation.kind === 'group' && pictures.length > 1}
		<!-- A group with pictures: up to four of its members, tiled. -->
		<span
			class="grid {sizeClass} grid-cols-2 grid-rows-2 overflow-hidden rounded-full bg-default"
			aria-hidden="true"
		>
			{#each pictures.slice(0, 4) as url, index (index)}
				<img src={url} alt="" class="size-full object-cover" />
			{/each}
		</span>
	{:else}
		<PersonAvatar
			person={{
				id: conversation.id,
				displayName: conversation.name,
				avatarUrl: conversation.avatarUrl
			}}
			class={sizeClass}
		/>
	{/if}
	{#if conversation.isAi}
		<span class={TAG_CLASS}>{m.chat_ai_badge()}</span>
	{:else if conversation.isExternal}
		<span class={TAG_CLASS} title={m.chat_ext_label()}>{m.chat_ext_badge()}</span>
	{/if}
	{#if conversation.isOnline}
		<span
			role="img"
			aria-label={m.chat_online()}
			class="absolute right-0 bottom-0 size-2.5 rounded-full bg-success ring-2 ring-surface"
		></span>
	{/if}
</span>
