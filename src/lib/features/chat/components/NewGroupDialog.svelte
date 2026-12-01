<script lang="ts">
	import { m } from '#lib/core/i18n/locale.ts';
	import { PersonMultiPicker } from '#lib/entities/person/index.ts';
	import { FormDialog } from '@eiol/ui/form-dialog';
	import { FormField } from '@eiol/ui/form-field';
	import { Input } from '@eiol/ui/input';
	import { toast } from '@eiol/ui/sonner';

	// Name a group and choose its members. There is no group endpoint yet, so creating only
	// confirms (spike); the checks are the real ones.
	let { open = $bindable() }: { open: boolean } = $props();

	const MIN_MEMBERS = 2;

	let name = $state('');
	let members = $state<string[]>([]);
	let hasTried = $state(false);

	const nameError = $derived(hasTried && !name.trim() ? m.chat_group_name_required() : undefined);
	const membersError = $derived(
		hasTried && members.length < MIN_MEMBERS
			? m.chat_group_members_required({ count: MIN_MEMBERS })
			: undefined
	);

	$effect(() => {
		if (!open) {
			name = '';
			members = [];
			hasTried = false;
		}
	});

	function create(): void {
		hasTried = true;
		if (!name.trim() || members.length < MIN_MEMBERS) return;
		toast.success(m.chat_group_created({ name: name.trim() }));
		open = false;
	}
</script>

<FormDialog
	bind:open
	title={m.chat_new_group()}
	description={m.chat_new_group_description()}
	submitLabel={m.chat_new_group_create()}
	dirty={name.trim() !== '' || members.length > 0}
	onsubmit={create}
>
	<div class="grid gap-4">
		<FormField label={m.chat_group_name()} required error={nameError}>
			{#snippet children(control)}
				<Input {...control} bind:value={name} placeholder={m.chat_group_name_placeholder()} />
			{/snippet}
		</FormField>
		<FormField label={m.chat_group_members()} error={membersError}>
			{#snippet children(control)}
				<PersonMultiPicker {...control} bind:value={members} />
			{/snippet}
		</FormField>
		<p class="text-xs text-muted" aria-live="polite">
			{m.chat_group_selected({ count: members.length })}
		</p>
	</div>
</FormDialog>
