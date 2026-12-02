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
	import * as InputGroup from '@eiol/ui/input-group';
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

	const form = $state<NewWorkspaceState>({
		name: '',
		slug: '',
		isSlugEdited: false,
		hasTakenSlug: false,
		error: null,
		isSubmitting: false
	});

	let alertRef = $state<HTMLDivElement | null>(null);
	let slugInput = $state<HTMLInputElement | null>(null);
	let availabilityTimer: number | undefined;
	let availabilityRequest = 0;

	const slugErrorText = $derived(form.hasTakenSlug ? m.auth_new_slug_taken() : undefined);
	// A taken address is the field's error, not the form's: shown once, under the field.
	const formErrorText = $derived(form.error ? formatErrorMessage(form.error) : undefined);

	function updateName(event: Event): void {
		const value = (event.currentTarget as HTMLInputElement).value;
		form.name = value;
		if (!form.isSlugEdited) form.slug = buildSlug(value);
	}

	function updateSlug(event: Event): void {
		form.isSlugEdited = true;
		const value = (event.currentTarget as HTMLInputElement).value;
		// Keep a separator typed at the end, or "my-" could never become "my-co".
		form.slug = buildSlug(value) + (/[-\s]$/.test(value) && buildSlug(value) ? '-' : '');
	}

	async function focusErrorAlert(): Promise<void> {
		await tick();
		alertRef?.focus();
	}

	async function submit(event: SubmitEvent): Promise<void> {
		event.preventDefault();
		if (form.isSubmitting) return;

		form.hasTakenSlug = false;
		form.error = null;
		const slug = buildSlug(form.slug);
		form.slug = slug;
		if (isReservedSlug(slug)) {
			form.hasTakenSlug = true;
			slugInput?.focus();
			return;
		}

		form.isSubmitting = true;
		try {
			await createWorkspace(form.name, slug);
			await goto(resolve('/(app)/[workspace]', { workspace: slug }));
		} catch (error) {
			if (
				error instanceof ApiError &&
				error.field === 'slug' &&
				(error.code === 'CONFLICT' || error.code === 'VALIDATION_FAILED')
			) {
				form.hasTakenSlug = true;
				slugInput?.focus();
			} else {
				form.error = error;
				await focusErrorAlert();
			}
		} finally {
			form.isSubmitting = false;
		}
	}

	// The address is checked only after the user stops typing; a later keystroke invalidates the
	// answer already in flight so an older slug cannot mark the current one as taken.
	$effect(() => {
		const slug = form.slug;
		const request = ++availabilityRequest;
		window.clearTimeout(availabilityTimer);
		form.hasTakenSlug = false;
		form.error = null;

		if (slug.length === 0) return;
		if (isReservedSlug(slug)) {
			form.hasTakenSlug = true;
			return;
		}

		availabilityTimer = window.setTimeout(() => {
			void (async () => {
				try {
					const isAvailable = await isSlugAvailable(slug);
					if (request !== availabilityRequest || form.slug !== slug) return;
					if (!isAvailable) form.hasTakenSlug = true;
				} catch (error) {
					if (request !== availabilityRequest || form.slug !== slug) return;
					form.error = error;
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
				<Alert.Root variant="destructive" tabindex={-1} bind:ref={alertRef}>
					<Alert.Title>{formErrorText}</Alert.Title>
				</Alert.Root>
			{/if}

			<FormField label={m.auth_new_name()} required>
				{#snippet children(control)}
					<Input {...control} value={form.name} autocomplete="name" required oninput={updateName} />
				{/snippet}
			</FormField>

			<FormField label={m.auth_new_slug()} error={slugErrorText} required>
				{#snippet children(control)}
					<InputGroup.Root>
						<InputGroup.Addon><InputGroup.Text>eiol.ai/</InputGroup.Text></InputGroup.Addon>
						<InputGroup.Input
							bind:ref={slugInput}
							{...control}
							value={form.slug}
							required
							oninput={updateSlug}
						/>
					</InputGroup.Root>
				{/snippet}
			</FormField>

			<Button type="submit" class="w-full" disabled={form.isSubmitting}>
				{#if form.isSubmitting}
					<Spinner />
				{/if}
				{m.auth_new_submit()}
			</Button>
		</form>
	</Card.Content>
</Card.Root>
