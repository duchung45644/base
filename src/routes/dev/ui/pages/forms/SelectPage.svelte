<script lang="ts">
	import { Label } from '@eiol/ui/label';
	import * as Select from '@eiol/ui/select';
	import Controls from '../../catalog/Controls.svelte';
	import Example from '../../catalog/Example.svelte';
	import KnobSelect from '../../catalog/KnobSelect.svelte';
	import KnobSwitch from '../../catalog/KnobSwitch.svelte';

	const STATUSES = [
		{ value: 'todo', label: 'To do' },
		{ value: 'doing', label: 'Doing' },
		{ value: 'done', label: 'Done' },
		{ value: 'blocked', label: 'Blocked', disabled: true }
	];
	const LONG = 'A status with a name long enough to be cut off in a narrow trigger';

	let value = $state('');
	let size = $state<string>('default');
	let disabled = $state(false);
	const chosen = $derived(STATUSES.find((item) => item.value === value)?.label);
</script>

<Controls>
	{#snippet preview()}
		<div class="grid gap-1.5">
			<Label for="catalog-select">Status</Label>
			<Select.Root type="single" bind:value {disabled}>
				<Select.Trigger id="catalog-select" size={size as 'sm' | 'default'} class="w-48">
					{chosen ?? 'Pick a status'}
				</Select.Trigger>
				<Select.Content>
					{#each STATUSES as item (item.value)}
						<Select.Item {...item} />
					{/each}
				</Select.Content>
			</Select.Root>
		</div>
	{/snippet}
	<KnobSelect label="size" options={['default', 'sm']} bind:value={size} />
	<KnobSwitch label="disabled" bind:checked={disabled} />
</Controls>

<Example title="Groups and long text">
	<Select.Root type="single">
		<Select.Trigger class="w-56" aria-label="Assignee">Pick a person</Select.Trigger>
		<Select.Content>
			<Select.Group>
				<Select.Label>Design</Select.Label>
				<Select.Item value="an" label="Nguyễn Văn An" />
				<Select.Item value="binh" label="Trần Thị Bình" />
			</Select.Group>
			<Select.Separator />
			<Select.Group>
				<Select.Label>Engineering</Select.Label>
				<Select.Item value="long" label={LONG} />
			</Select.Group>
		</Select.Content>
	</Select.Root>
	<Select.Root type="single" value="long">
		<Select.Trigger class="w-48" aria-label="Long value">
			<span class="truncate">{LONG}</span>
		</Select.Trigger>
		<Select.Content><Select.Item value="long" label={LONG} /></Select.Content>
	</Select.Root>
	<Select.Root type="single" disabled>
		<Select.Trigger class="w-40" aria-label="Disabled">Disabled</Select.Trigger>
		<Select.Content><Select.Item value="x" label="x" /></Select.Content>
	</Select.Root>
</Example>
