<script lang="ts">
	import { onMount } from 'svelte';
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import {
		deleteCurrentSession,
		listMyWorkspaces,
		type MyWorkspace
	} from '#lib/core/auth/authApi.ts';
	import { formatErrorMessage } from '#lib/core/errors/errorMessage.ts';
	import { m } from '#lib/core/i18n/locale.ts';
	import * as Alert from '@eiol/ui/alert';
	import { Button } from '@eiol/ui/button';
	import * as Card from '@eiol/ui/card';
	import { Spinner } from '@eiol/ui/spinner';

	let phase = $state<'loading' | 'ready' | 'error'>('loading');
	let workspaces = $state<MyWorkspace[]>([]);
	let error = $state<unknown>(null);
	let isSigningOut = $state(false);

	const errorText = $derived(error ? formatErrorMessage(error) : undefined);

	async function signOut(): Promise<void> {
		if (isSigningOut) return;
		isSigningOut = true;
		try {
			await deleteCurrentSession();
			await goto(resolve('/(auth)/login'));
		} finally {
			isSigningOut = false;
		}
	}

	onMount(() => {
		void (async () => {
			try {
				const { items } = await listMyWorkspaces();
				if (items.length === 0) {
					await goto(resolve('/(auth)/new'));
					return;
				}
				workspaces = items;
				phase = 'ready';
			} catch (caught) {
				error = caught;
				phase = 'error';
			}
		})();
	});
</script>

<Card.Root class="w-full max-w-sm">
	<Card.Header>
		<Card.Title>{m.auth_workspaces_title()}</Card.Title>
	</Card.Header>
	<Card.Content>
		{#if phase === 'loading'}
			<Spinner />
		{:else if phase === 'error' && errorText}
			<Alert.Root variant="destructive">
				<Alert.Title>{errorText}</Alert.Title>
			</Alert.Root>
		{:else}
			<div class="flex flex-col gap-4">
				{#each workspaces as workspace (workspace.slug)}
					<Button
						variant="link"
						href={resolve('/(app)/[workspaceSlug]', { workspaceSlug: workspace.slug })}
						class="flex-col items-start"
					>
						<span>{workspace.name}</span>
						<span class="text-muted">eiol.ai/{workspace.slug}</span>
					</Button>
				{/each}
				<Button variant="outline" href={resolve('/(auth)/new')}>
					{m.auth_workspaces_create()}
				</Button>
				<Button variant="ghost" onclick={signOut} disabled={isSigningOut}>
					{m.auth_sign_out()}
				</Button>
			</div>
		{/if}
	</Card.Content>
</Card.Root>
