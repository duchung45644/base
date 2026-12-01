<script lang="ts">
	import { m } from '#lib/core/i18n/locale.ts';
	import * as Tabs from '@eiol/ui/tabs';
	import type { ConversationFilter } from '../state/conversationListState.svelte.ts';

	interface Props {
		value: ConversationFilter;
		onChange: (value: ConversationFilter) => void;
	}

	let { value, onChange }: Props = $props();

	// Label functions keep the text tied to the locale, which can change while the list is open.
	const FILTERS = [
		{ value: 'all', label: () => m.chat_filter_all() },
		{ value: 'unread', label: () => m.chat_filter_unread() },
		{ value: 'starred', label: () => m.chat_filter_starred() },
		{ value: 'people', label: () => m.chat_filter_people() },
		{ value: 'ai', label: () => m.chat_filter_ai() },
		{ value: 'archived', label: () => m.chat_filter_archived() }
	] as const satisfies ReadonlyArray<{ value: ConversationFilter; label: () => string }>;
</script>

<Tabs.Root {value} onValueChange={(next) => onChange(next as ConversationFilter)}>
	<!-- justify-start: a centred row that overflows loses its left end, which cannot be scrolled to.
	     The row scrolls sideways without a bar (the tabs are reached by touch, wheel or Tab), and the right edge fades to show there are more. -->
	<Tabs.List
		aria-label={m.chat_filter_label()}
		class="w-full scrollbar-none justify-start overflow-x-auto overflow-y-hidden"
	>
		{#each FILTERS as filter (filter.value)}
			<Tabs.Trigger value={filter.value}>{filter.label()}</Tabs.Trigger>
		{/each}
	</Tabs.List>
</Tabs.Root>
