<script lang="ts">
	import { tick } from 'svelte';
	import { resolve } from '$app/paths';
	import { ApiError } from '#lib/api/transport/http.ts';
	import { createPasswordReset } from '#lib/core/auth/authApi.ts';
	import { formatErrorMessage } from '#lib/core/errors/errorMessage.ts';
	import { m } from '#lib/core/i18n/locale.ts';
	import * as Alert from '@eiol/ui/alert';
	import { Button } from '@eiol/ui/button';
	import * as Card from '@eiol/ui/card';
	import { FormField } from '@eiol/ui/form-field';
	import { Input } from '@eiol/ui/input';
	import { Spinner } from '@eiol/ui/spinner';

	let email = $state('');
	let errorMessage = $state<string | null>(null);
	let isPending = $state(false);
	let isSent = $state(false);
	let errorAlert = $state<HTMLDivElement | null>(null);

	async function showError(message: string): Promise<void> {
		errorMessage = message;
		await tick();
		errorAlert?.focus();
	}

	async function handleSubmit(event: SubmitEvent): Promise<void> {
		event.preventDefault();
		if (isPending) return;
		isPending = true;
		errorMessage = null;
		try {
			await createPasswordReset(email);
			isSent = true;
		} catch (error) {
			const message =
				error instanceof ApiError && error.code === 'RATE_LIMITED'
					? m.auth_rate_limited({ seconds: error.retryAfterSeconds ?? 60 })
					: formatErrorMessage(error);
			await showError(message);
		} finally {
			isPending = false;
		}
	}
</script>

<Card.Root class="w-full max-w-sm">
	<Card.Header>
		<Card.Title>{m.auth_forgot_title()}</Card.Title>
		<Card.Description>{m.auth_forgot_hint()}</Card.Description>
	</Card.Header>
	{#if isSent}
		<Card.Content>
			<p>{m.auth_forgot_sent()}</p>
		</Card.Content>
	{:else}
		<form onsubmit={handleSubmit}>
			<Card.Content>
				{#if errorMessage}
					<Alert.Root variant="destructive" bind:ref={errorAlert} tabindex="-1">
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
			</Card.Content>
			<Card.Footer>
				<Button type="submit" class="w-full" disabled={isPending}>
					{#if isPending}
						<Spinner aria-hidden="true" />
					{/if}
					{m.auth_forgot_submit()}
				</Button>
			</Card.Footer>
		</form>
	{/if}
	<Card.Footer>
		<Button variant="link" href={resolve('/(auth)/login')}>{m.auth_back_to_login()}</Button>
	</Card.Footer>
</Card.Root>
