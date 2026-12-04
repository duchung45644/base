<script lang="ts">
	import { tick } from 'svelte';
	import { page } from '$app/state';
	import { resolve } from '$app/paths';
	import { ApiError } from '#lib/api/transport/http.ts';
	import { confirmPasswordReset } from '#lib/core/auth/authApi.ts';
	import { passwordRejectionMessage } from '#lib/core/auth/passwordRejection.ts';
	import { formatErrorMessage } from '#lib/core/errors/errorMessage.ts';
	import { m } from '#lib/core/i18n/locale.ts';
	import * as Alert from '@eiol/ui/alert';
	import { Button } from '@eiol/ui/button';
	import * as Card from '@eiol/ui/card';
	import { FormField } from '@eiol/ui/form-field';
	import { PasswordInput } from '@eiol/ui/input-group';
	import { Spinner } from '@eiol/ui/spinner';

	let password = $state('');
	let errorMessage = $state<string | null>(null);
	let passwordError = $state<string | null>(null);
	let isPending = $state(false);
	let isDone = $state(false);
	let isLinkInvalid = $state(false);
	let formErrorAlert = $state<HTMLDivElement | null>(null);
	let invalidAlert = $state<HTMLDivElement | null>(null);

	const token = $derived(page.url.searchParams.get('token'));

	// Takes a getter: the alert renders only after the state change, so its ref is read after tick.
	async function focusAlert(getAlert: () => HTMLDivElement | null): Promise<void> {
		await tick();
		getAlert()?.focus();
	}

	async function handleSubmit(event: SubmitEvent): Promise<void> {
		event.preventDefault();
		if (!token || isPending) return;
		isPending = true;
		errorMessage = null;
		passwordError = null;
		try {
			await confirmPasswordReset(token, password);
			isDone = true;
		} catch (error) {
			if (
				error instanceof ApiError &&
				(error.code === 'TOKEN_INVALID' || error.code === 'TOKEN_EXPIRED')
			) {
				isLinkInvalid = true;
				await focusAlert(() => invalidAlert);
			} else if (passwordRejectionMessage(error) !== null) {
				passwordError = passwordRejectionMessage(error);
			} else {
				errorMessage = formatErrorMessage(error);
				await focusAlert(() => formErrorAlert);
			}
		} finally {
			isPending = false;
		}
	}
</script>

<Card.Root class="w-full max-w-sm">
	<Card.Header>
		<Card.Title>{m.auth_reset_title()}</Card.Title>
	</Card.Header>
	{#if !token || isLinkInvalid}
		<Card.Content>
			<Alert.Root variant="destructive" bind:ref={invalidAlert} tabindex={-1}>
				<Alert.Description>{m.auth_link_invalid()}</Alert.Description>
			</Alert.Root>
			<Button variant="link" href={resolve('/(auth)/forgot-password')}>
				{m.auth_forgot_title()}
			</Button>
		</Card.Content>
	{:else if isDone}
		<Card.Content>
			<p>{m.auth_reset_done()}</p>
		</Card.Content>
		<Card.Footer>
			<Button variant="link" href={resolve('/(auth)/login')}>{m.auth_back_to_login()}</Button>
		</Card.Footer>
	{:else}
		<form onsubmit={handleSubmit}>
			<Card.Content>
				{#if errorMessage}
					<Alert.Root variant="destructive" bind:ref={formErrorAlert} tabindex={-1}>
						<Alert.Description>{errorMessage}</Alert.Description>
					</Alert.Root>
				{/if}
				<FormField
					label={m.auth_password()}
					description={m.auth_password_rule_hint()}
					error={passwordError ?? undefined}
					required
				>
					{#snippet children(control)}
						<PasswordInput
							{...control}
							bind:value={password}
							name="password"
							autocomplete="new-password"
							minlength={8}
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
					{m.auth_reset_submit()}
				</Button>
			</Card.Footer>
		</form>
	{/if}
</Card.Root>
