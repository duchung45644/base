<script lang="ts">
	import { tick } from 'svelte';
	import SparklesIcon from '@lucide/svelte/icons/sparkles';
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import { ApiError } from '#lib/api/transport/http.ts';
	import { createUser } from '#lib/core/auth/authApi.ts';
	import { isStrongPassword } from '#lib/core/auth/passwordRule.ts';
	import { parseNextPath } from '#lib/core/auth/nextPath.ts';
	import { formatErrorMessage } from '#lib/core/errors/errorMessage.ts';
	import { m } from '#lib/core/i18n/locale.ts';
	import { AuthTabs, isCapsLockOn, SocialButtons } from '#lib/widgets/auth-card/index.ts';
	import * as Alert from '@eiol/ui/alert';
	import { Button } from '@eiol/ui/button';
	import * as Card from '@eiol/ui/card';
	import { FormField } from '@eiol/ui/form-field';
	import { InputGroup, InputGroupInput, PasswordInput } from '@eiol/ui/input-group';
	import { Spinner } from '@eiol/ui/spinner';

	interface SignupState {
		lastName: string;
		firstName: string;
		username: string;
		phone: string;
		email: string;
		password: string;
		confirmPassword: string;
		capsLock: boolean;
		isPending: boolean;
		isDone: boolean;
		error: { message: string; code: string | null } | null;
	}

	let form = $state<SignupState>({
		lastName: '',
		firstName: '',
		username: '',
		phone: '',
		email: '',
		password: '',
		confirmPassword: '',
		capsLock: false,
		isPending: false,
		isDone: false,
		error: null
	});
	let errorAlert = $state<HTMLDivElement | null>(null);

	const next = $derived(parseNextPath(page.url.searchParams.get('next')));
	const nextQuery = $derived(next === '/' ? '' : new URLSearchParams({ next }).toString());
	const isMismatch = $derived(
		form.confirmPassword !== '' && form.confirmPassword !== form.password
	);
	const isComplete = $derived(
		form.lastName.trim() !== '' &&
			form.firstName.trim() !== '' &&
			form.username.trim() !== '' &&
			form.email !== '' &&
			form.password !== '' &&
			form.password === form.confirmPassword
	);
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
		if (!isStrongPassword(form.password)) {
			form.error = { message: m.auth_password_rule_strong(), code: 'WEAK_PASSWORD' };
			return;
		}
		form.isPending = true;
		form.error = null;
		try {
			await createUser({
				lastName: form.lastName.trim(),
				firstName: form.firstName.trim(),
				username: form.username.trim(),
				phone: form.phone.trim() || undefined,
				email: form.email,
				password: form.password
			});
			form.isDone = true;
		} catch (error) {
			if (error instanceof ApiError && error.code === 'WEAK_PASSWORD') {
				form.error = { message: m.auth_password_rule_strong(), code: error.code };
			} else if (error instanceof ApiError && error.code === 'USERNAME_TAKEN') {
				form.error = { message: m.auth_username_taken(), code: error.code };
			} else {
				await showError(buildErrorMessage(error), error instanceof ApiError ? error.code : null);
			}
		} finally {
			form.isPending = false;
		}
	}
</script>

<Card.Root
	class="w-full max-w-md rounded-xl border border-border shadow-2xl shadow-black/40 [--card-spacing:--spacing(4)]"
>
	<Card.Header class="text-center">
		<Card.Title class="text-2xl font-bold">{m.auth_signup_title()}</Card.Title>
		<Card.Description>{m.auth_signup_subtitle()}</Card.Description>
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
			<div
				class="mt-2.5 flex items-start gap-2.5 rounded-lg border border-accent/40 bg-accent-soft p-2.5 text-xs leading-5 text-link"
			>
				<SparklesIcon aria-hidden="true" class="mt-0.5 size-4 shrink-0" />
				<p class="text-pretty">
					{m.auth_signup_banner_before()}<strong>
						{m.auth_signup_banner_bold()}
					</strong>{m.auth_signup_banner_after()}
				</p>
			</div>
			<form class="mt-2.5 flex flex-col gap-2" onsubmit={handleSubmit}>
				<div class="grid grid-cols-2 gap-3">
					<FormField label={m.auth_family_name()} required>
						{#snippet children(control)}
							<InputGroup>
								<InputGroupInput
									{...control}
									bind:value={form.lastName}
									name="lastName"
									placeholder={m.auth_family_name_placeholder()}
									autocomplete="family-name"
									required
								/>
							</InputGroup>
						{/snippet}
					</FormField>
					<FormField label={m.auth_given_name()} required>
						{#snippet children(control)}
							<InputGroup>
								<InputGroupInput
									{...control}
									bind:value={form.firstName}
									name="firstName"
									placeholder={m.auth_given_name_placeholder()}
									autocomplete="given-name"
									required
								/>
							</InputGroup>
						{/snippet}
					</FormField>
				</div>
				<div class="grid grid-cols-2 gap-3">
					<FormField
						label={m.auth_username()}
						error={form.error?.code === 'USERNAME_TAKEN' ? form.error.message : undefined}
						required
					>
						{#snippet children(control)}
							<InputGroup>
								<InputGroupInput
									{...control}
									bind:value={form.username}
									name="username"
									placeholder={m.auth_username_placeholder()}
									autocomplete="username"
									required
								/>
							</InputGroup>
						{/snippet}
					</FormField>
					<FormField label={m.auth_phone()}>
						{#snippet children(control)}
							<InputGroup>
								<InputGroupInput
									{...control}
									bind:value={form.phone}
									type="tel"
									name="phone"
									placeholder={m.auth_phone_placeholder()}
									autocomplete="tel"
								/>
							</InputGroup>
						{/snippet}
					</FormField>
				</div>
				<FormField label={m.auth_email()} required>
					{#snippet children(control)}
						<InputGroup>
							<InputGroupInput
								{...control}
								bind:value={form.email}
								type="email"
								name="email"
								placeholder={m.auth_email_placeholder()}
								autocomplete="email"
								required
							/>
						</InputGroup>
					{/snippet}
				</FormField>
				<div class="grid grid-cols-2 items-start gap-3">
					<FormField
						label={m.auth_password()}
						error={form.error?.code === 'WEAK_PASSWORD' ? form.error.message : undefined}
						required
					>
						{#snippet children(control)}
							<PasswordInput
								{...control}
								aria-describedby={[control['aria-describedby'], 'password-rule']
									.filter(Boolean)
									.join(' ')}
								bind:value={form.password}
								name="password"
								placeholder="••••••••"
								autocomplete="new-password"
								required
								onkeydown={(event) => (form.capsLock = isCapsLockOn(event))}
								onkeyup={(event) => (form.capsLock = isCapsLockOn(event))}
								onblur={() => (form.capsLock = false)}
							/>
						{/snippet}
					</FormField>
					<FormField
						label={m.auth_confirm_password()}
						error={isMismatch ? m.auth_password_mismatch() : undefined}
						required
					>
						{#snippet children(control)}
							<PasswordInput
								{...control}
								bind:value={form.confirmPassword}
								name="confirmPassword"
								placeholder="••••••••"
								autocomplete="new-password"
								required
							/>
						{/snippet}
					</FormField>
				</div>
				<p id="password-rule" class="-mt-0.5 text-xs leading-5 text-pretty text-muted">
					{m.auth_password_rule_strong()}
				</p>
				<span aria-live="polite" class="text-xs text-status-warning" class:sr-only={!form.capsLock}>
					{m.auth_caps_lock()}
				</span>
				{#if form.error && form.error.code !== 'WEAK_PASSWORD' && form.error.code !== 'USERNAME_TAKEN'}
					<Alert.Root variant="destructive" bind:ref={errorAlert} tabindex={-1}>
						<Alert.Description>{form.error.message}</Alert.Description>
					</Alert.Root>
				{/if}
				<Button
					type="submit"
					class="mt-0.5 w-full rounded-md disabled:bg-default disabled:text-subtle disabled:opacity-100"
					disabled={form.isPending || !isComplete}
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
		<p class="mt-3 text-center text-sm">
			<a href={loginHref} class="text-link">{m.auth_signup_has_account()}</a>
		</p>
	</Card.Content>
</Card.Root>
