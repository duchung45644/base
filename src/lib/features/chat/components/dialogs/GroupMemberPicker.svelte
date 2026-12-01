<script lang="ts">
	import SearchIcon from '@lucide/svelte/icons/search';
	import { m } from '#lib/core/i18n/locale.ts';
	import { searchPeople } from '#lib/entities/person/api/searchPeople.ts';
	import { PersonAvatar, type Person } from '#lib/entities/person/index.ts';
	import { Checkbox } from '@eiol/ui/checkbox';
	import { Input } from '@eiol/ui/input';
	import { Spinner } from '@eiol/ui/spinner';

	// Choose the members of a new group: the list is always on screen (search on top, one row per
	// person with a checkbox), not a drop-down over the dialog, so the whole choice is visible.
	interface Props {
		value: string[];
		/** Passed to the search box so a FormField's label and error read with it. */
		id?: string;
		'aria-invalid'?: boolean | 'true' | 'false';
		'aria-describedby'?: string;
	}

	let { value = $bindable(), ...inputProps }: Props = $props();

	const SEARCH_DELAY_MS = 250;

	let query = $state('');
	let people = $state<Person[]>([]);
	let isLoading = $state(true);

	$effect(() => {
		const text = query.trim();
		const controller = new AbortController();
		isLoading = true;
		const timer = setTimeout(
			async () => {
				try {
					people = await searchPeople(text, controller.signal);
				} catch {
					if (!controller.signal.aborted) people = [];
				} finally {
					if (!controller.signal.aborted) isLoading = false;
				}
			},
			text ? SEARCH_DELAY_MS : 0
		);
		return () => {
			clearTimeout(timer);
			controller.abort();
		};
	});

	function toggle(id: string, isChecked: boolean): void {
		value = isChecked ? [...value, id] : value.filter((item) => item !== id);
	}
</script>

<div class="grid gap-2">
	<div class="relative">
		<SearchIcon
			aria-hidden="true"
			class="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 text-muted"
		/>
		<Input
			{...inputProps}
			type="search"
			bind:value={query}
			placeholder={m.person_picker_search()}
			class="ps-9"
		/>
	</div>
	<div
		class="h-56 overflow-y-auto rounded-xl border border-border p-1"
		role="group"
		aria-label={m.chat_group_members()}
		aria-busy={isLoading}
	>
		{#if isLoading && people.length === 0}
			<div class="flex h-full items-center justify-center"><Spinner /></div>
		{:else if people.length === 0}
			<p class="flex h-full items-center justify-center text-sm text-muted">
				{m.person_picker_empty()}
			</p>
		{:else}
			{#each people as person (person.id)}
				<label
					class="flex cursor-pointer items-center gap-3 rounded-lg px-2.5 py-2 hover:bg-default has-[[aria-checked=true]]:bg-accent/10"
				>
					<PersonAvatar {person} />
					<span class="min-w-0 flex-1">
						<span class="block truncate text-sm font-medium">{person.displayName}</span>
						{#if person.email}
							<span class="block truncate text-xs text-muted">{person.email}</span>
						{/if}
					</span>
					<Checkbox
						checked={value.includes(person.id)}
						onCheckedChange={(next) => toggle(person.id, next)}
						aria-label={person.displayName}
					/>
				</label>
			{/each}
		{/if}
	</div>
</div>
