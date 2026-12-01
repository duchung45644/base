<script lang="ts">
	import { m } from '#lib/core/i18n/locale.ts';
	import { searchPeople } from '#lib/entities/person/api/searchPeople.ts';
	import { PersonAvatar, type Person } from '#lib/entities/person/index.ts';
	import { Button } from '@eiol/ui/button';
	import * as Dialog from '@eiol/ui/dialog';
	import { Input } from '@eiol/ui/input';
	import { Spinner } from '@eiol/ui/spinner';
	import { toast } from '@eiol/ui/sonner';

	// Find a member by name or email and add them to the contacts. There is no contacts endpoint
	// yet, so "Add" only confirms (spike): the list of people is the real members search.
	let { open = $bindable() }: { open: boolean } = $props();

	const SEARCH_DELAY_MS = 250;

	let query = $state('');
	let people = $state<Person[]>([]);
	let isSearching = $state(false);
	let added = $state<string[]>([]);

	const text = $derived(query.trim());

	$effect(() => {
		if (!open || !text) {
			people = [];
			isSearching = false;
			return;
		}
		const controller = new AbortController();
		isSearching = true;
		const timer = setTimeout(async () => {
			try {
				people = await searchPeople(text, controller.signal);
			} catch {
				if (!controller.signal.aborted) people = [];
			} finally {
				if (!controller.signal.aborted) isSearching = false;
			}
		}, SEARCH_DELAY_MS);
		return () => {
			clearTimeout(timer);
			controller.abort();
		};
	});

	$effect(() => {
		if (!open) {
			query = '';
			added = [];
		}
	});

	function add(person: Person): void {
		added = [...added, person.id];
		toast.success(m.chat_contact_added({ name: person.displayName }));
	}
</script>

<Dialog.Root bind:open>
	<Dialog.Content class="sm:max-w-md">
		<Dialog.Header>
			<Dialog.Title>{m.chat_add_contact()}</Dialog.Title>
			<Dialog.Description>{m.chat_add_contact_description()}</Dialog.Description>
		</Dialog.Header>
		<Input
			type="search"
			bind:value={query}
			placeholder={m.chat_add_contact_placeholder()}
			aria-label={m.chat_add_contact_placeholder()}
		/>
		<div class="min-h-40" aria-live="polite">
			{#if !text}
				<p class="py-10 text-center text-sm text-muted">{m.chat_add_contact_hint()}</p>
			{:else if isSearching}
				<div class="flex justify-center py-10"><Spinner /></div>
			{:else if people.length === 0}
				<p class="py-10 text-center text-sm text-muted">{m.chat_add_contact_empty()}</p>
			{:else}
				<ul class="-mx-2 grid gap-0.5">
					{#each people as person (person.id)}
						<li class="flex items-center gap-3 rounded-xl px-2 py-2 hover:bg-default">
							<PersonAvatar {person} />
							<span class="min-w-0 flex-1">
								<span class="block truncate text-sm font-semibold">{person.displayName}</span>
								{#if person.email}
									<span class="block truncate text-xs text-muted">{person.email}</span>
								{/if}
							</span>
							<Button
								size="sm"
								variant={added.includes(person.id) ? 'secondary' : 'default'}
								disabled={added.includes(person.id)}
								onclick={() => add(person)}
							>
								{added.includes(person.id) ? m.chat_contact_added_label() : m.chat_contact_add()}
							</Button>
						</li>
					{/each}
				</ul>
			{/if}
		</div>
	</Dialog.Content>
</Dialog.Root>
