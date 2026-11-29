<script lang="ts">
	import { onMount } from 'svelte';
	import { bootAuth } from '#lib/core/auth/auth.ts';
	import { setWorkspace } from '#lib/core/session/scope.ts';
	import { PersonMultiPicker, PersonPicker, type Person } from '#lib/entities/person/index.ts';
	import { FormField } from '@eiol/ui/form-field';
	import Example from '../../catalog/Example.svelte';

	// The picker searches the members API, so this page starts the fake backend and a session
	// first, as the app shell does. The catalog has no /:workspace route, so it takes the fake
	// backend's first workspace.
	const CHOSEN: Person[] = [
		{ id: 'user-2', displayName: 'Nguyễn Văn An', givenName: 'Văn An', familyName: 'Nguyễn' }
	];

	let isReady = $state(false);
	let assignee = $state<string | null>(null);
	let watchers = $state<string[]>([]);
	let owner = $state<string | null>('user-2');

	onMount(() => {
		void (async () => {
			const { startMockBackend } = await import('../../../../../mocks/browser.ts');
			await startMockBackend();
			setWorkspace('acme');
			isReady = await bootAuth(() => {});
		})();
	});
</script>

{#if isReady}
	<Example title="One person">
		<div class="w-72" data-testid="single">
			<FormField label="Assignee">
				{#snippet children(props)}<PersonPicker
						{...props}
						clearable
						bind:value={assignee}
					/>{/snippet}
			</FormField>
			<p class="mt-2 text-xs text-muted">value: {assignee ?? 'null'}</p>
		</div>
	</Example>

	<Example title="Several people">
		<div class="w-72" data-testid="multi">
			<FormField label="Watchers">
				{#snippet children(props)}<PersonMultiPicker {...props} bind:value={watchers} />{/snippet}
			</FormField>
			<p class="mt-2 text-xs text-muted">value: {watchers.join(', ') || '[]'}</p>
		</div>
	</Example>

	<Example title="Already chosen: shown before any search">
		<div class="w-72" data-testid="preset">
			<PersonPicker aria-label="Owner" people={CHOSEN} bind:value={owner} />
		</div>
	</Example>
{:else}
	<p class="text-sm text-muted">Starting the fake backend…</p>
{/if}
