<script lang="ts">
	import { onMount, tick } from 'svelte';
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import { ApiError } from '#lib/api/transport/http.ts';
	import {
		confirmEmailVerification,
		createEmailVerification,
		listMyWorkspaces
	} from '#lib/core/auth/authApi.ts';
	import { buildLandingPath } from '#lib/core/auth/landing.ts';
	import { parseNextPath } from '#lib/core/auth/nextPath.ts';
	import { formatErrorMessage } from '#lib/core/errors/errorMessage.ts';
	import { m } from '#lib/core/i18n/locale.ts';
	import * as Alert from '@eiol/ui/alert';
	import { Button } from '@eiol/ui/button';
	import * as Card from '@eiol/ui/card';
	import { FormField } from '@eiol/ui/form-field';
	import { Input } from '@eiol/ui/input';
	import { Spinner } from '@eiol/ui/spinner';

	type VerificationState = 'pending' | 'expired' | 'invalid';

	let verificationState = $state<VerificationState>('pending');
	let email = $state('');
	let errorMessage = $state<string | null>(null);
	let isSending = $state(false);
	let isSent = $state(false);
	let errorAlert = $state<HTMLDivElement | null>(null);

	const token = $derived(page.url.searchParams.get('token'));

	async function showError(message: string): Promise<void> {
		errorMessage = message;
		await tick();
		errorAlert?.focus();
	}

	async function handleResend(event: SubmitEvent): Promise<void> {
		event.preventDefault();
		if (isSending) return;
		isSending = true;
		errorMessage = null;
		try {
			await createEmailVerification(email);
			isSent = true;
		} catch (error) {
			const message =
				error instanceof ApiError && error.code === 'RATE_LIMITED'
					? m.auth_rate_limited({ seconds: error.retryAfterSeconds ?? 60 })
					: formatErrorMessage(error);
			await showError(message);
		} finally {
			isSending = false;
		}
	}

	onMount(() => {
		if (!token) {
			verificationState = 'invalid';
			return;
		}
		const tokenToConfirm = token;
		void (async () => {
			try {
				await confirmEmailVerification(tokenToConfirm);
			} catch (error) {
				verificationState =
					error instanceof ApiError && error.code === 'TOKEN_EXPIRED' ? 'expired' : 'invalid';
				return;
			}
			// Verified and signed in: a failure from here on is not a bad link, so the (app)
			// screens take over and show it.
			const next = parseNextPath(page.url.searchParams.get('next'));
			const landingPath = await listMyWorkspaces()
				.then((workspaces) => buildLandingPath(next, workspaces))
				.catch(() => next);
			// landingPath is same-origin: parseNextPath / buildLandingPath only return paths.
			await goto(resolve(landingPath));
		})();
	});
</script>

<Card.Root class="w-full max-w-sm">
	<Card.Header>
		<Card.Title>{m.auth_verify_title()}</Card.Title>
	</Card.Header>
	{#if verificationState === 'pending'}
		<Card.Content class="items-center">
			<Spinner aria-hidden="true" />
			<p>{m.auth_verify_pending()}</p>
		</Card.Content>
	{:else if verificationState === 'invalid'}
		<Card.Content>
			<Alert.Root variant="destructive">
				<Alert.Description>{m.auth_link_invalid()}</Alert.Description>
			</Alert.Root>
			<Button variant="link" href={resolve('/(auth)/login')}>{m.auth_back_to_login()}</Button>
		</Card.Content>
	{:else if isSent}
		<Card.Content>
			<p>{m.auth_check_email()}</p>
		</Card.Content>
	{:else}
		<Card.Content>
			<Alert.Root variant="destructive">
				<Alert.Description>{m.auth_link_invalid()}</Alert.Description>
			</Alert.Root>
			<form onsubmit={handleResend}>
				{#if errorMessage}
					<Alert.Root variant="destructive" bind:ref={errorAlert} tabindex={-1}>
						<Alert.Description>{errorMessage}</Alert.Description>
					</Alert.Root>
				{/if}
				<FormField label={m.auth_email()} required>
					{#snippet children(control)}
						<Input
							{...control}
							bind:value={email}
							type="email"
							name="email"
							autocomplete="email"
							required
						/>
					{/snippet}
				</FormField>
				<Button type="submit" class="w-full" disabled={isSending}>
					{#if isSending}
						<Spinner aria-hidden="true" />
					{/if}
					{m.auth_verify_resend()}
				</Button>
			</form>
		</Card.Content>
	{/if}
</Card.Root>
