<script lang="ts">
	import { tick } from 'svelte';
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import MailIcon from '@lucide/svelte/icons/mail';
	import UserIcon from '@lucide/svelte/icons/user';
	import { ApiError } from '#lib/api/transport/http.ts';
	import { createUser } from '#lib/core/auth/authApi.ts';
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

	interface SignupState {
		name: string;
		email: string;
		password: string;
		capsLock: boolean;
		isPending: boolean;
		isDone: boolean;
		error: { message: string; code: string | null } | null;
	}

	let form = $state<SignupState>({
		name: '',
		email: '',
		password: '',
		capsLock: false,
		isPending: false,
		isDone: false,
		error: null
	});
	let errorAlert = $state<HTMLDivElement | null>(null);

	const next = $derived(parseNextPath(page.url.searchParams.get('next')));
	const nextQuery = $derived(next === '/' ? '' : new URLSearchParams({ next }).toString());
	const loginHref = $derived(
		nextQuery ? resolve(`/(auth)/login?${nextQuery}`) : resolve('/(auth)/login')
	);

	function buildErrorMessage(error: unknown): string {
		if (error instanceof ApiError && error.code === 'RATE_LIMITED') {
			return m.auth_rate_limited({ seconds: error.retryAfterSeconds ?? 60 });
		}
		return formatErrorMessage(error);
	}

	async function showError(message: string, code: string | null = null): Promise<void> {
		form.error = { message, code };
		// The alert is rendered by this state change, so its ref exists only after the tick.
		await tick();
		errorAlert?.focus();
	}

	async function handleSubmit(event: SubmitEvent): Promise<void> {
		event.preventDefault();
		if (form.isPending) return;
		form.isPending = true;
		form.error = null;
		try {
			await createUser(form.name, form.email, form.password);
			form.isDone = true;
		} catch (error) {
			if (error instanceof ApiError && error.code === 'WEAK_PASSWORD') {
				form.error = { message: m.auth_password_rule(), code: error.code };
			} else {
				await showError(buildErrorMessage(error), error instanceof ApiError ? error.code : null);
			}
		} finally {
			form.isPending = false;
		}
	}
</script>

<Card.Root class="w-full max-w-md rounded-xl border border-border">
	<Card.Header class="text-center">
		<Card.Title class="text-2xl font-bold">{m.auth_signup_title()}</Card.Title>
	</Card.Header>
	{#if form.isDone}
		<Card.Content>
			<Alert.Root>
				<Alert.Description>{m.auth_check_email()}</Alert.Description>
			</Alert.Root>
			<Button variant="link" href={resolve('/(auth)/login')}>{m.auth_back_to_login()}</Button>
		</Card.Content>
	{:else}
		<Card.Content>
			<AuthTabs active="signup" {next} />
			<form class="mt-6 flex flex-col gap-4" onsubmit={handleSubmit}>
				<FormField label={m.auth_signup_name()} required hideLabel>
					{#snippet children(control)}
						<InputGroup>
							<InputGroupAddon>
								<UserIcon aria-hidden="true" />
							</InputGroupAddon>
							<InputGroupInput
								{...control}
								bind:value={form.name}
								name="name"
								placeholder={m.auth_signup_name()}
								autocomplete="name"
								required
							/>
						</InputGroup>
					{/snippet}
				</FormField>
				<FormField label={m.auth_email()} required hideLabel>
					{#snippet children(control)}
						<InputGroup>
							<InputGroupAddon>
								<MailIcon aria-hidden="true" />
							</InputGroupAddon>
							<InputGroupInput
								{...control}
								bind:value={form.email}
								type="email"
								name="email"
								placeholder={m.auth_email()}
								autocomplete="email"
								required
							/>
						</InputGroup>
					{/snippet}
				</FormField>
				<FormField
					label={m.auth_password()}
					hideLabel
					description={m.auth_password_rule()}
					error={form.error?.code === 'WEAK_PASSWORD' ? form.error.message : undefined}
					required
				>
					{#snippet children(control)}
						<PasswordInput
							hasLockIcon
							{...control}
							bind:value={form.password}
							name="password"
							placeholder={m.auth_password()}
							autocomplete="new-password"
							minlength={8}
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
				</div>
				{#if form.error && form.error.code !== 'WEAK_PASSWORD'}
					<Alert.Root variant="destructive" bind:ref={errorAlert} tabindex={-1}>
						<Alert.Description>{form.error.message}</Alert.Description>
					</Alert.Root>
				{/if}
				<Button
					type="submit"
					class="w-full rounded-md disabled:bg-default disabled:text-subtle disabled:opacity-100"
					disabled={form.isPending || !form.name || !form.email || !form.password}
				>
					{#if form.isPending}
						<Spinner aria-hidden="true" />
					{/if}
					{m.auth_signup_submit()}
				</Button>
			</form>
		</Card.Content>
	{/if}
	<Card.Content>
		<SocialButtons {next} />
		<p class="mt-6 text-center text-sm">
			<a href={loginHref} class="text-link">{m.auth_signup_has_account()}</a>
		</p>
	</Card.Content>
</Card.Root>
