<script lang="ts">
	import { m } from '#lib/core/i18n/locale.ts';
	import { ConversationList } from '#lib/features/chat/index.ts';
	import type { LayoutProps } from './$types';

	let { children }: LayoutProps = $props();
</script>

<!-- Full width, under the shell's header: the list on the left, the open conversation beside it.
     The conversation itself is the next slice; today the right side is an empty area. -->
<div class="flex h-[calc(100dvh-3.25rem)]">
	<aside
		aria-label={m.chat_list_label()}
		class="flex w-full flex-col border-r border-border md:w-80 md:shrink-0"
	>
		<ConversationList />
	</aside>
	<div class="hidden min-w-0 flex-1 md:block">{@render children()}</div>
</div>
