<script lang="ts">
	import { tick } from 'svelte';
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import MailIcon from '@lucide/svelte/icons/mail';
	import { ApiError } from '#lib/api/transport/http.ts';
	import {
		createEmailVerification,
		createSession,
		listMyWorkspaces
	} from '#lib/core/auth/authApi.ts';
	import { buildLandingPath } from '#lib/core/auth/landing.ts';
	import { parseNextPath } from '#lib/core/auth/nextPath.ts';
	import { formatErrorMessage } from '#lib/core/errors/errorMessage.ts';
	import { m } from '#lib/core/i18n/locale.ts';
	import { AuthTabs, isCapsLockOn, SocialButtons } from '#lib/widgets/auth-card/index.ts';
	import * as Alert from '@eiol/ui/alert';
	import { Button } from '@eiol/ui/button';
	import * as Card from '@eiol/ui/card';
	import { FormField } from '@eiol/ui/form-field';
	import {
		InputGroup,
		InputGroupAddon,
		InputGroupInput,
		PasswordInput
	} from '@eiol/ui/input-group';
	import { Spinner } from '@eiol/ui/spinner';

	interface LoginState {
		identifier: string;
		password: string;
		capsLock: boolean;
		isPending: boolean;
		isVerificationSent: boolean;
		error: { message: string; code: string | null } | null;
	}

	let form = $state<LoginState>({
		identifier: '',
		password: '',
		capsLock: false,
		isPending: false,
		isVerificationSent: false,
		error: null
	});
	let errorAlert = $state<HTMLDivElement | null>(null);

	const next = $derived(parseNextPath(page.url.searchParams.get('next')));
	const nextQuery = $derived(next === '/' ? '' : new URLSearchParams({ next }).toString());
	const signupHref = $derived(
		nextQuery ? resolve(`/(auth)/signup?${nextQuery}`) : resolve('/(auth)/signup')
	);

	function buildErrorMessage(error: unknown): string {
		if (error instanceof ApiError) {
			switch (error.code) {
				case 'INVALID_CREDENTIALS':
					return m.auth_login_failed();
				case 'EMAIL_NOT_VERIFIED':
					return m.auth_email_not_verified();
				case 'RATE_LIMITED':
					return m.auth_rate_limited({ seconds: error.retryAfterSeconds ?? 60 });
			}
		}
		return formatErrorMessage(error);
	}

	async function showError(message: string, code: string | null = null): Promise<void> {
		form.error = { message, code };
		form.isVerificationSent = false;
		// The alert is rendered by this state change, so its ref exists only after the tick.
		await tick();
		errorAlert?.focus();
	}

	async function handleSubmit(event: SubmitEvent): Promise<void> {
		event.preventDefault();
		if (form.isPending) return;
		form.isPending = true;
		form.error = null;
		form.isVerificationSent = false;
		try {
			await createSession(form.identifier, form.password);
			const workspaces = await listMyWorkspaces();
			await goto(resolve(buildLandingPath(next, workspaces)));
		} catch (error) {
			await showError(buildErrorMessage(error), error instanceof ApiError ? error.code : null);
		} finally {
			form.isPending = false;
		}
	}

	async function handleResend(): Promise<void> {
		if (form.isPending) return;
		form.isPending = true;
		try {
			await createEmailVerification(form.identifier);
			form.error = null;
			form.isVerificationSent = true;
		} catch (error) {
			await showError(buildErrorMessage(error), error instanceof ApiError ? error.code : null);
		} finally {
			form.isPending = false;
		}
	}
</script>

<Card.Root class="w-full max-w-lg rounded-xl border border-border shadow-2xl shadow-black/40">
	<Card.Header class="text-center">
		<Card.Title class="text-2xl font-bold">{m.auth_login_title()}</Card.Title>
		<Card.Description>{m.auth_login_subtitle()}</Card.Description>
	</Card.Header>
	<Card.Content>
		<AuthTabs active="login" {next} />
		<form class="mt-6 flex flex-col gap-4" onsubmit={handleSubmit}>
			<FormField label={m.auth_login_identifier()} required hideLabel>
				{#snippet children(control)}
					<InputGroup>
						<InputGroupAddon>
							<MailIcon aria-hidden="true" />
						</InputGroupAddon>
						<InputGroupInput
							{...control}
							bind:value={form.identifier}
							name="identifier"
							placeholder={m.auth_login_identifier()}
							autocomplete="username"
							required
						/>
					</InputGroup>
				{/snippet}
			</FormField>
			<FormField label={m.auth_password()} required hideLabel>
				{#snippet children(control)}
					<PasswordInput
						hasLockIcon
						{...control}
						bind:value={form.password}
						name="password"
						placeholder={m.auth_password()}
						autocomplete="current-password"
						required
						onkeydown={(event) => (form.capsLock = isCapsLockOn(event))}
						onkeyup={(event) => (form.capsLock = isCapsLockOn(event))}
						onblur={() => (form.capsLock = false)}
					/>
				{/snippet}
			</FormField>
			<div class="flex items-center justify-between gap-4">
				<span
					aria-live="polite"
					class="text-xs text-status-warning"
					class:invisible={!form.capsLock}
				>
					{m.auth_caps_lock()}
				</span>
				<Button variant="link" href={resolve('/(auth)/forgot-password')}>
					{m.auth_login_forgot()}
				</Button>
			</div>
			{#if form.error}
				<Alert.Root variant="destructive" bind:ref={errorAlert} tabindex={-1}>
					<Alert.Description>{form.error.message}</Alert.Description>
					{#if form.error.code === 'EMAIL_NOT_VERIFIED'}
						<!-- The server resends by email address; a username or phone number has none to send to,
						     so that person types the address on the verification page. -->
						{#if form.identifier.includes('@')}
							<Button variant="link" disabled={form.isPending} onclick={() => void handleResend()}>
								{m.auth_verify_resend()}
							</Button>
						{:else}
							<Button variant="link" href={resolve('/(auth)/verify-email')}>
								{m.auth_verify_resend()}
							</Button>
						{/if}
					{/if}
				</Alert.Root>
			{:else if form.isVerificationSent}
				<Alert.Root bind:ref={errorAlert} tabindex={-1}>
					<Alert.Description>{m.auth_check_email()}</Alert.Description>
				</Alert.Root>
			{/if}
			<Button
				type="submit"
				class="w-full rounded-md disabled:bg-default disabled:text-subtle disabled:opacity-100"
				disabled={form.isPending || !form.identifier || !form.password}
			>
				{#if form.isPending}
					<Spinner aria-hidden="true" />
				{/if}
				{m.auth_login_submit()}
			</Button>
		</form>
		<SocialButtons {next} />
		<p class="mt-6 text-center text-sm">
			<a href={signupHref} class="text-link">{m.auth_login_no_account()}</a>
		</p>
	</Card.Content>
</Card.Root>
