<script lang="ts">
	import { onMount } from 'svelte';
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import * as Alert from '@eiol/ui/alert';
	import { Button } from '@eiol/ui/button';
	import * as Card from '@eiol/ui/card';
	import { Spinner } from '@eiol/ui/spinner';
	import { completeGoogleSignIn, listMyWorkspaces } from '#lib/core/auth/authApi.ts';
	import { buildLandingPath } from '#lib/core/auth/landing.ts';
	import { parseNextPath } from '#lib/core/auth/nextPath.ts';
	import { m } from '#lib/core/i18n/locale.ts';

	let phase = $state<'pending' | 'failed'>('pending');

	onMount(() => {
		const code = page.url.searchParams.get('code');
		const state = page.url.searchParams.get('state');
		if (!code || !state) {
			phase = 'failed';
			return;
		}

		void (async () => {
			try {
				const next = await completeGoogleSignIn(code, state);
				const landing = buildLandingPath(parseNextPath(next), await listMyWorkspaces());
				await goto(resolve(landing), { replaceState: true });
			} catch {
				phase = 'failed';
			}
		})();
	});
</script>

<Card.Root class="w-full max-w-sm">
	<Card.Content class="flex flex-col gap-4">
		{#if phase === 'pending'}
			<div class="flex items-center gap-2">
				<Spinner />
				<span>{m.auth_oauth_pending()}</span>
			</div>
		{:else}
			<Alert.Root variant="destructive">
				<Alert.Title>{m.auth_oauth_failed()}</Alert.Title>
				<Alert.Description>
					<Button href={resolve('/(auth)/login')}>{m.auth_back_to_login()}</Button>
				</Alert.Description>
			</Alert.Root>
		{/if}
	</Card.Content>
</Card.Root>
