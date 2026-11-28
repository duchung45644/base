<script lang="ts">
	import { MultiCombobox } from '@eiol/ui/combobox';
	import type { HTMLButtonAttributes } from 'svelte/elements';
	import { m } from '#lib/core/i18n/locale.ts';
	import type { Person } from '../model/person.types.ts';
	import PersonAvatar from './PersonAvatar.svelte';
	import { PersonDirectory } from './personDirectory.svelte.ts';

	// Choose several members (assignees, watchers): MultiCombobox over the members search,
	// chips with avatars. Other attributes (id, aria-* from FormField) go on the trigger.
	type Props = Omit<HTMLButtonAttributes, 'value' | 'children' | 'placeholder'> & {
		value?: string[];
		/** The chosen people, when known, so the chips show them before any search. */
		people?: readonly Person[];
		clearable?: boolean;
		onvaluechange?: (value: string[]) => void;
	};

	let { value = $bindable([]), people = [], ...restProps }: Props = $props();

	const directory = new PersonDirectory();
	const options = $derived(directory.buildOptions(people));
	// Given people first (they may never come back from a search), then search results.
	const findPerson = (id: string): Person | undefined =>
		people.find((person) => person.id === id) ?? directory.find(id);
</script>

<MultiCombobox
	bind:value
	{options}
	search={directory.search}
	placeholder={m.person_picker_placeholder()}
	searchPlaceholder={m.person_picker_search()}
	emptyText={m.person_picker_empty()}
	{...restProps}
>
	{#snippet leading(option)}
		{@const person = findPerson(option.value)}
		{#if person}<PersonAvatar {person} size="sm" />{/if}
	{/snippet}
</MultiCombobox>
