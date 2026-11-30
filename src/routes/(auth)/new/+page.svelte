<script lang="ts">
	import { tick } from 'svelte';
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { ApiError } from '#lib/api/transport/http.ts';
	import { createWorkspace, isSlugAvailable } from '#lib/core/auth/authApi.ts';
	import { buildSlug, isReservedSlug } from '#lib/core/auth/slug.ts';
	import { formatErrorMessage } from '#lib/core/errors/errorMessage.ts';
	import { m } from '#lib/core/i18n/locale.ts';
	import * as Alert from '@eiol/ui/alert';
	import { Button } from '@eiol/ui/button';
	import * as Card from '@eiol/ui/card';
	import { FormField } from '@eiol/ui/form-field';
	import { Input } from '@eiol/ui/input';
	import { InputGroup } from '@eiol/ui/input-group';
	import { Spinner } from '@eiol/ui/spinner';

	const SLUG_CHECK_IDLE_MS = 300;

	interface NewWorkspaceState {
		name: string;
		slug: string;
		isSlugEdited: boolean;
		hasTakenSlug: boolean;
		error: unknown;
		isSubmitting: boolean;
	}

	const state = $state<NewWorkspaceState>({
		name: '',
		slug: '',
		isSlugEdited: false,
		hasTakenSlug: false,
		error: null,
		isSubmitting: false
	});

	let alertRef: HTMLDivElement | null = null;
	let availabilityTimer: number | undefined;
	let availabilityRequest = 0;

	const slugErrorText = $derived(state.hasTakenSlug ? m.auth_new_slug_taken() : undefined);
	const formErrorText = $derived(
		state.hasTakenSlug
			? m.auth_new_slug_taken()
			: state.error
				? formatErrorMessage(state.error)
				: undefined
	);

	function updateName(event: Event): void {
		const value = (event.currentTarget as HTMLInputElement).value;
		state.name = value;
		if (!state.isSlugEdited) state.slug = buildSlug(value);
	}

	function updateSlug(event: Event): void {
		state.isSlugEdited = true;
		state.slug = buildSlug((event.currentTarget as HTMLInputElement).value);
	}

	async function focusErrorAlert(): Promise<void> {
		await tick();
		alertRef?.focus();
	}

	async function submit(event: SubmitEvent): Promise<void> {
		event.preventDefault();
		if (state.isSubmitting) return;

		state.hasTakenSlug = false;
		state.error = null;
		const slug = state.slug;
		if (isReservedSlug(slug)) {
			state.hasTakenSlug = true;
			await focusErrorAlert();
			return;
		}

		state.isSubmitting = true;
		try {
			await createWorkspace(state.name, slug);
			await goto(resolve('/(app)/[workspaceSlug]', { workspaceSlug: slug }));
		} catch (error) {
			if (
				error instanceof ApiError &&
				(error.code === 'SLUG_TAKEN' || error.code === 'SLUG_RESERVED')
			) {
				state.hasTakenSlug = true;
			} else {
				state.error = error;
			}
			await focusErrorAlert();
		} finally {
			state.isSubmitting = false;
		}
	}

	// The address is checked only after the user stops typing; a later keystroke invalidates the
	// answer already in flight so an older slug cannot mark the current one as taken.
	$effect(() => {
		const slug = state.slug;
		const isEdited = state.isSlugEdited;
		const request = ++availabilityRequest;
		window.clearTimeout(availabilityTimer);
		state.hasTakenSlug = false;
		state.error = null;

		if (!isEdited || slug.length === 0) return;
		if (isReservedSlug(slug)) {
			state.hasTakenSlug = true;
			return;
		}

		availabilityTimer = window.setTimeout(() => {
			void (async () => {
				try {
					const isAvailable = await isSlugAvailable(slug);
					if (request !== availabilityRequest || state.slug !== slug) return;
					if (!isAvailable) state.hasTakenSlug = true;
				} catch (error) {
					if (request !== availabilityRequest || state.slug !== slug) return;
					state.error = error;
				}
			})();
		}, SLUG_CHECK_IDLE_MS);

		return () => window.clearTimeout(availabilityTimer);
	});
</script>

<Card.Root class="w-full max-w-sm">
	<Card.Header>
		<Card.Title>{m.auth_new_title()}</Card.Title>
	</Card.Header>
	<Card.Content>
		<form class="flex flex-col gap-4" onsubmit={submit}>
			{#if formErrorText}
				<Alert.Root variant="destructive" tabindex="-1" bind:ref={alertRef}>
					<Alert.Title>{formErrorText}</Alert.Title>
				</Alert.Root>
			{/if}

			<FormField label={m.auth_new_name()} required>
				{#snippet children(control)}
					<Input
						{...control}
						value={state.name}
						autocomplete="name"
						required
						oninput={updateName}
					/>
				{/snippet}
			</FormField>

			<FormField label={m.auth_new_slug()} error={slugErrorText} required>
				{#snippet children(control)}
					<InputGroup.Root>
						<InputGroup.Text>eiol.ai/</InputGroup.Text>
						<InputGroup.Input {...control} value={state.slug} required oninput={updateSlug} />
					</InputGroup.Root>
				{/snippet}
			</FormField>

			<Button type="submit" class="w-full" disabled={state.isSubmitting}>
				{#if state.isSubmitting}
					<Spinner />
				{/if}
				{m.auth_new_submit()}
			</Button>
		</form>
	</Card.Content>
</Card.Root>
