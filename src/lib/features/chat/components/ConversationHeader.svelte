<script lang="ts">
	import ChevronLeft from '@lucide/svelte/icons/chevron-left';
	import { resolve } from '$app/paths';
	import { m } from '#lib/core/i18n/locale.ts';
	import { getWorkspace } from '#lib/core/session/session.svelte.ts';
	import { PersonAvatar } from '#lib/entities/person/index.ts';
	import { Badge } from '@eiol/ui/badge';

	interface Props {
		name: string;
		memberCount?: number;
		isAi: boolean;
	}

	let { name, memberCount, isAi }: Props = $props();

	const listHref = $derived(resolve('/(app)/[workspace]/chat', { workspace: getWorkspace() }));
</script>

<div class="flex h-15 items-center gap-2 border-b border-border px-2">
	<a
		href={listHref}
		aria-label={m.chat_back_to_list()}
		class="inline-flex size-11 items-center justify-center md:hidden"
	>
		<ChevronLeft class="size-5" aria-hidden="true" />
	</a>
	<PersonAvatar person={{ id: name, displayName: name }} size="default" />
	<div class="min-w-0">
		<div class="flex items-center gap-2">
			<h1 class="truncate font-semibold">{name}</h1>
			{#if isAi}
				<Badge variant="secondary">{m.chat_ai_badge()}</Badge>
			{/if}
		</div>
		{#if memberCount !== undefined}
			<p class="text-xs text-muted">{m.chat_members_count({ count: memberCount })}</p>
		{/if}
	</div>
</div>
