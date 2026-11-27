<script lang="ts">
	import { Checkbox } from '@eiol/ui/checkbox';
	import { Label } from '@eiol/ui/label';
	import Controls from '../../catalog/Controls.svelte';
	import Example from '../../catalog/Example.svelte';
	import KnobSwitch from '../../catalog/KnobSwitch.svelte';

	let checked = $state(false);
	let indeterminate = $state(false);
	let disabled = $state(false);
	let invalid = $state(false);

	const STATES = [
		{ id: 'off', label: 'Unchecked', checked: false },
		{ id: 'on', label: 'Checked', checked: true },
		{ id: 'mixed', label: 'Mixed', checked: false, indeterminate: true },
		{ id: 'disabled', label: 'Disabled', checked: true, disabled: true },
		{ id: 'invalid', label: 'Invalid', checked: false, invalid: true }
	];
</script>

<Controls>
	{#snippet preview()}
		<div class="flex items-center gap-2">
			<Checkbox
				id="catalog-checkbox"
				bind:checked
				bind:indeterminate
				{disabled}
				aria-invalid={invalid}
			/>
			<Label for="catalog-checkbox">Accept the terms</Label>
		</div>
	{/snippet}
	<KnobSwitch label="checked" bind:checked />
	<KnobSwitch label="indeterminate" bind:checked={indeterminate} />
	<KnobSwitch label="disabled" bind:checked={disabled} />
	<KnobSwitch label="invalid" bind:checked={invalid} />
</Controls>

<Example title="States">
	{#each STATES as item (item.id)}
		<div class="flex items-center gap-2">
			<Checkbox
				id="catalog-checkbox-{item.id}"
				checked={item.checked}
				indeterminate={item.indeterminate}
				disabled={item.disabled}
				aria-invalid={item.invalid}
			/>
			<Label for="catalog-checkbox-{item.id}">{item.label}</Label>
		</div>
	{/each}
</Example>
