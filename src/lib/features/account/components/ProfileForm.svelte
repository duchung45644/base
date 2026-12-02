<script lang="ts">
	import { m } from '#lib/core/i18n/locale.ts';
	import { PersonAvatar, type Person } from '#lib/entities/person/index.ts';
	import { LocaleSelect } from '#lib/widgets/locale-select/index.ts';
	import Monitor from '@lucide/svelte/icons/monitor';
	import Moon from '@lucide/svelte/icons/moon';
	import Sun from '@lucide/svelte/icons/sun';
	import { Button } from '@eiol/ui/button';
	import { FormField } from '@eiol/ui/form-field';
	import { Input } from '@eiol/ui/input';
	import { setMode, userPrefersMode } from '@eiol/ui/theme';
	import * as Select from '@eiol/ui/select';
	import { uiTheme } from '#lib/core/theme/uiTheme.svelte.ts';
	import { DEFAULT_UI_THEME, formatThemeName, UI_THEMES } from '#lib/core/theme/uiThemes.ts';

	// Placeholder until the backend has a "who am I" endpoint (same as the sidebar account menu).
	const PERSON: Person = {
		id: 'me',
		displayName: 'Demo User',
		givenName: 'Demo',
		familyName: 'User',
		email: 'demo@eiol.dev'
	};

	const MODES = $derived([
		{ value: 'light', label: m.account_profile_theme_light(), Icon: Sun },
		{ value: 'dark', label: m.account_profile_theme_dark(), Icon: Moon },
		{ value: 'system', label: m.account_profile_theme_system(), Icon: Monitor }
	] as const);

	function themeLabel(name: string): string {
		const label = formatThemeName(name);
		return name === DEFAULT_UI_THEME
			? `${label} (${m.account_profile_color_theme_default()})`
			: label;
	}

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
		<FormField label={m.account_profile_color_theme()} group>
			<Select.Root
				type="single"
				value={uiTheme.theme}
				onValueChange={(next) => void uiTheme.set(next)}
			>
				<Select.Trigger class="w-56" aria-label={m.account_profile_color_theme()}>
					{themeLabel(uiTheme.theme)}
				</Select.Trigger>
				<Select.Content>
					{#each UI_THEMES as theme (theme)}
						<Select.Item value={theme} label={themeLabel(theme)} />
					{/each}
				</Select.Content>
			</Select.Root>
		</FormField>
		<FormField label={m.account_profile_theme()} group>
			<div class="flex gap-2" role="group" aria-label={m.account_profile_theme()}>
				{#each MODES as { value, label, Icon } (value)}
					<Button
						type="button"
						variant={userPrefersMode.current === value ? 'secondary' : 'outline'}
						aria-pressed={userPrefersMode.current === value}
						onclick={() => setMode(value)}
					>
						<Icon />
						{label}
					</Button>
				{/each}
			</div>
		</FormField>
	</section>

	<div class="flex justify-end gap-2">
		<Button type="button" variant="outline">{m.account_profile_cancel()}</Button>
		<Button type="button">{m.account_profile_save()}</Button>
	</div>
</form>
