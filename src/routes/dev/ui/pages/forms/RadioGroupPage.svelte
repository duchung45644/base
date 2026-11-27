<script lang="ts">
	import { FormField } from '@eiol/ui/form-field';
	import { Label } from '@eiol/ui/label';
	import * as RadioGroup from '@eiol/ui/radio-group';
	import Controls from '../../catalog/Controls.svelte';
	import Example from '../../catalog/Example.svelte';
	import KnobSelect from '../../catalog/KnobSelect.svelte';
	import KnobSwitch from '../../catalog/KnobSwitch.svelte';

	const PRIORITIES = [
		{ value: 'low', label: 'Low' },
		{ value: 'medium', label: 'Medium' },
		{ value: 'high', label: 'High' },
		{ value: 'urgent', label: 'Urgent (admins only)', disabled: true }
	];
	const LONG =
		'Notify everyone who follows this project, including guests and people outside the team';

	let value = $state('medium');
	let orientation = $state<string>('vertical');
	let disabled = $state(false);
	let invalid = $state(false);
</script>

{#snippet options(prefix: string, items: typeof PRIORITIES)}
	{#each items as item (item.value)}
		<div class="flex items-center gap-2">
			<RadioGroup.Item id="{prefix}-{item.value}" value={item.value} disabled={item.disabled} />
			<Label for="{prefix}-{item.value}">{item.label}</Label>
		</div>
	{/each}
{/snippet}

<Controls>
	{#snippet preview()}
		<FormField
			label="Priority"
			group
			required
			error={invalid ? 'Pick a priority.' : undefined}
			{disabled}
		>
			{#snippet children(control)}
				<RadioGroup.Root
					{...control}
					bind:value
					required
					{disabled}
					orientation={orientation as 'vertical' | 'horizontal'}
					class={orientation === 'horizontal' ? 'flex flex-wrap gap-4' : undefined}
				>
					{@render options('playground', PRIORITIES)}
				</RadioGroup.Root>
			{/snippet}
		</FormField>
	{/snippet}
	<KnobSelect label="orientation" options={['vertical', 'horizontal']} bind:value={orientation} />
	<KnobSwitch label="disabled" bind:checked={disabled} />
	<KnobSwitch label="invalid" bind:checked={invalid} />
</Controls>

<Example title="States">
	<div class="grid w-full gap-6 sm:grid-cols-3">
		<FormField label="Default" group description="Who sees the task.">
			{#snippet children(control)}
				<RadioGroup.Root {...control} value="team">
					{@render options('default', [
						{ value: 'me', label: 'Only me' },
						{ value: 'team', label: 'My team' }
					])}
				</RadioGroup.Root>
			{/snippet}
		</FormField>
		<FormField label="Invalid" group required error="Choose one.">
			{#snippet children(control)}
				<RadioGroup.Root {...control} required>
					{@render options('invalid', [
						{ value: 'yes', label: 'Yes' },
						{ value: 'no', label: 'No' }
					])}
				</RadioGroup.Root>
			{/snippet}
		</FormField>
		<FormField label="Disabled" group disabled>
			{#snippet children(control)}
				<RadioGroup.Root {...control} value="a" disabled>
					{@render options('disabled', [
						{ value: 'a', label: 'Daily' },
						{ value: 'b', label: 'Weekly' }
					])}
				</RadioGroup.Root>
			{/snippet}
		</FormField>
		<FormField label="Long text" group class="max-w-72">
			{#snippet children(control)}
				<RadioGroup.Root {...control} value="short">
					{@render options('long', [
						{ value: 'short', label: 'Only the assignee' },
						{ value: 'long', label: LONG }
					])}
				</RadioGroup.Root>
			{/snippet}
		</FormField>
	</div>
</Example>
