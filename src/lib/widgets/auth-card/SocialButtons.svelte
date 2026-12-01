<script lang="ts">
	import { onMount } from 'svelte';
	import {
		getAuthProviders,
		getOAuthAuthorizeUrl,
		type AuthProviders,
		type OAuthProvider
	} from '#lib/core/auth/authApi.ts';
	import { formatErrorMessage } from '#lib/core/errors/errorMessage.ts';
	import { m } from '#lib/core/i18n/locale.ts';
	import * as Alert from '@eiol/ui/alert';
	import { Button } from '@eiol/ui/button';
	import BrandIcon from './BrandIcon.svelte';

	interface Props {
		next: string;
	}

	let { next }: Props = $props();

	const PROVIDER_NAMES: Record<Exclude<OAuthProvider, 'google'>, string> = {
		microsoft: 'Microsoft',
		facebook: 'Facebook',
		linkedin: 'LinkedIn',
		apple: 'Apple'
	};

	let providers = $state<OAuthProvider[]>([]);
	let buttonStyle = $state<AuthProviders['buttonStyle']>('labelled');
	let isPending = $state(false);
	let errorMessage = $state<string | null>(null);

	const isGoogleEnabled = $derived(providers.includes('google'));
	const otherProviders = $derived(
		providers.filter(
			(provider): provider is Exclude<OAuthProvider, 'google'> => provider !== 'google'
		)
	);

	onMount(() => {
		void (async () => {
			try {
				const authProviders = await getAuthProviders();
				if (authProviders.providers.length === 0) return;
				providers = authProviders.providers;
				buttonStyle = authProviders.buttonStyle;
			} catch {
				// A CMS failure hides the social row; password sign-in still works.
			}
		})();
	});

	async function signInWith(provider: OAuthProvider): Promise<void> {
		if (isPending) return;
		isPending = true;
		errorMessage = null;
		try {
			location.assign(await getOAuthAuthorizeUrl(provider, next));
		} catch (error) {
			errorMessage = formatErrorMessage(error);
			isPending = false;
		}
	}
</script>

<!-- Brand names are proper nouns, not translatable copy, so they stay literal. -->
{#if providers.length > 0}
	<div class="mt-3 flex items-center gap-3">
		<div class="h-px flex-1 bg-border"></div>
		<span class="text-xs text-muted uppercase">{m.auth_or()}</span>
		<div class="h-px flex-1 bg-border"></div>
	</div>
	<!-- One two-column grid; Google stays first so the primary provider keeps its place. -->
	<div class="mt-2.5 grid grid-cols-2 gap-2">
		{#if isGoogleEnabled}
			<Button
				variant="outline"
				class="w-full bg-(--auth-provider-bg)"
				disabled={isPending}
				aria-label={buttonStyle === 'icon_only' ? 'Google' : undefined}
				onclick={() => void signInWith('google')}
			>
				<BrandIcon provider="google" />
				{#if buttonStyle === 'labelled'}
					<span>Google</span>
				{/if}
			</Button>
		{/if}
		{#each otherProviders as provider (provider)}
			{@const name = PROVIDER_NAMES[provider]}
			<Button
				variant="outline"
				class="w-full bg-(--auth-provider-bg)"
				disabled={isPending}
				aria-label={buttonStyle === 'icon_only' ? name : undefined}
				onclick={() => void signInWith(provider)}
			>
				<BrandIcon {provider} />
				{#if buttonStyle === 'labelled'}
					<span>{name}</span>
				{/if}
			</Button>
		{/each}
	</div>
	{#if errorMessage}
		<div class="mt-2">
			<Alert.Root variant="destructive">
				<Alert.Description>{errorMessage}</Alert.Description>
			</Alert.Root>
		</div>
	{/if}
{/if}
