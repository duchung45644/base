<script lang="ts">
	import { m } from '#lib/core/i18n/locale.ts';
	import { PersonAvatar, type Person } from '#lib/entities/person/index.ts';
	import { LocaleSelect } from '#lib/widgets/locale-select/index.ts';
	import Monitor from '@lucide/svelte/icons/monitor';
	import Moon from '@lucide/svelte/icons/moon';
	import Sun from '@lucide/svelte/icons/sun';
	import { Button } from '@eiol/ui/button';
	import * as Card from '@eiol/ui/card';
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

<form class="grid gap-6" onsubmit={(event) => event.preventDefault()}>
	<Card.Root class="py-0">
		<div class="h-24 bg-linear-to-r from-accent/25 via-accent/10 to-transparent"></div>
		<div class="flex flex-wrap items-end gap-4 px-6 pb-6">
			<PersonAvatar
				person={shown}
				class="-mt-12 size-24 shrink-0 ring-4 ring-surface"
				fallbackClass="text-2xl font-semibold"
			/>
			<div class="min-w-0 flex-1">
				<p class="truncate text-xl font-semibold">{shown.displayName}</p>
				<p class="truncate text-sm text-muted">{PERSON.email}</p>
			</div>
			<div class="flex flex-col items-end gap-1">
				<div class="flex gap-2">
					<Button type="button" variant="outline" size="sm">
						{m.account_profile_photo_change()}
					</Button>
					<Button type="button" variant="ghost" size="sm" disabled={!PERSON.avatarUrl}>
						{m.account_profile_photo_remove()}
					</Button>
				</div>
				<span class="text-xs text-muted">{m.account_profile_photo_hint()}</span>
			</div>
		</div>
	</Card.Root>

	<Card.Root>
		<Card.Header>
			<h2 class="text-base font-semibold">{m.account_profile_personal()}</h2>
			<Card.Description>{m.account_profile_personal_hint()}</Card.Description>
		</Card.Header>
		<Card.Content class="grid gap-4">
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
		</Card.Content>
	</Card.Root>

	<Card.Root>
		<Card.Header>
			<h2 class="text-base font-semibold">{m.account_profile_preferences()}</h2>
			<Card.Description>{m.account_profile_preferences_hint()}</Card.Description>
		</Card.Header>
		<Card.Content class="grid gap-4">
			<div class="grid gap-4 sm:grid-cols-2">
				<FormField label={m.account_profile_language()} group>
					<LocaleSelect class="w-full" />
				</FormField>
				<FormField label={m.account_profile_color_theme()} group>
					<Select.Root
						type="single"
						value={uiTheme.theme}
						onValueChange={(next) => void uiTheme.set(next)}
					>
						<Select.Trigger class="w-full" aria-label={m.account_profile_color_theme()}>
							{themeLabel(uiTheme.theme)}
						</Select.Trigger>
						<Select.Content>
							{#each UI_THEMES as theme (theme)}
								<Select.Item value={theme} label={themeLabel(theme)} />
							{/each}
						</Select.Content>
					</Select.Root>
				</FormField>
			</div>
			<FormField label={m.account_profile_theme()} group>
				<div
					class="inline-flex w-fit gap-1 rounded-xl bg-default p-1"
					role="group"
					aria-label={m.account_profile_theme()}
				>
					{#each MODES as { value, label, Icon } (value)}
						<Button
							type="button"
							size="sm"
							variant={userPrefersMode.current === value ? 'secondary' : 'ghost'}
							class={userPrefersMode.current === value ? 'bg-surface shadow-sm' : 'text-muted'}
							aria-pressed={userPrefersMode.current === value}
							onclick={() => setMode(value)}
						>
							<Icon />
							{label}
						</Button>
					{/each}
				</div>
			</FormField>
		</Card.Content>
	</Card.Root>

	<div class="flex justify-end gap-2">
		<Button type="button" variant="outline">{m.account_profile_cancel()}</Button>
		<Button type="button">{m.account_profile_save()}</Button>
	</div>
</form>
