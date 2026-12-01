<script lang="ts">
	import { m } from '#lib/core/i18n/locale.ts';
	import { PersonAvatar, type Person } from '#lib/entities/person/index.ts';
	import { LocaleSelect } from '#lib/widgets/locale-select/index.ts';
	import { Button } from '@eiol/ui/button';
	import { FormField } from '@eiol/ui/form-field';
	import { Input } from '@eiol/ui/input';

	// Placeholder until the backend has a "who am I" endpoint (same as the sidebar account menu).
	const PERSON: Person = {
		id: 'me',
		displayName: 'Demo User',
		givenName: 'Demo',
		familyName: 'User',
		email: 'demo@eiol.dev'
	};

	let familyName = $state(PERSON.familyName ?? '');
	let givenName = $state(PERSON.givenName ?? '');
	let displayName = $state(PERSON.displayName);
	let touched = $state({ family: false, given: false, display: false });

	const shown = $derived<Person>({
		...PERSON,
		displayName: displayName.trim() || PERSON.displayName
	});

	function requiredError(value: string, isTouched: boolean): string | undefined {
		return isTouched && !value.trim() ? m.account_profile_required() : undefined;
	}
</script>

<form class="grid max-w-2xl gap-6" onsubmit={(event) => event.preventDefault()}>
	<section class="flex items-center gap-4 border-b border-border pb-6">
		<PersonAvatar person={shown} class="size-20" />
		<div class="min-w-0 flex-1">
			<p class="truncate text-lg font-semibold">{shown.displayName}</p>
			<p class="truncate text-sm text-muted">{PERSON.email}</p>
			<div class="mt-2 flex flex-wrap items-center gap-2">
				<Button type="button" variant="outline" size="sm">
					{m.account_profile_photo_change()}
				</Button>
				<Button type="button" variant="outline" size="sm" disabled={!PERSON.avatarUrl}>
					{m.account_profile_photo_remove()}
				</Button>
				<span class="text-xs text-muted">{m.account_profile_photo_hint()}</span>
			</div>
		</div>
	</section>

	<section class="grid gap-4 border-b border-border pb-6">
		<h2 class="text-base font-semibold">{m.account_profile_personal()}</h2>
		<div class="grid gap-4 sm:grid-cols-2">
			<FormField
				label={m.account_profile_family_name()}
				required
				error={requiredError(familyName, touched.family)}
			>
				{#snippet children(control)}
					<Input {...control} bind:value={familyName} onblur={() => (touched.family = true)} />
				{/snippet}
			</FormField>
			<FormField
				label={m.account_profile_given_name()}
				required
				error={requiredError(givenName, touched.given)}
			>
				{#snippet children(control)}
					<Input {...control} bind:value={givenName} onblur={() => (touched.given = true)} />
				{/snippet}
			</FormField>
		</div>
		<FormField
			label={m.account_profile_display_name()}
			description={m.account_profile_display_name_hint()}
			required
			error={requiredError(displayName, touched.display)}
		>
			{#snippet children(control)}
				<Input {...control} bind:value={displayName} onblur={() => (touched.display = true)} />
			{/snippet}
		</FormField>
		<FormField
			label={m.account_profile_email()}
			description={m.account_profile_email_hint()}
			disabled
		>
			{#snippet children(control)}
				<Input {...control} type="email" value={PERSON.email} disabled />
			{/snippet}
		</FormField>
	</section>

	<section class="grid gap-4 border-b border-border pb-6">
		<h2 class="text-base font-semibold">{m.account_profile_preferences()}</h2>
		<FormField label={m.account_profile_language()} group>
			<LocaleSelect class="w-48" />
		</FormField>
	</section>

	<div class="flex justify-end gap-2">
		<Button type="button" variant="outline">{m.account_profile_cancel()}</Button>
		<Button type="button">{m.account_profile_save()}</Button>
	</div>
</form>
