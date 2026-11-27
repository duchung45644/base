<script lang="ts">
	import { Input } from '@eiol/ui/input';
	import { Label } from '@eiol/ui/label';
	import Controls from '../../catalog/Controls.svelte';
	import Example from '../../catalog/Example.svelte';
	import KnobSelect from '../../catalog/KnobSelect.svelte';
	import KnobSwitch from '../../catalog/KnobSwitch.svelte';
	import KnobText from '../../catalog/KnobText.svelte';

	const TYPES = ['text', 'email', 'password', 'number', 'date', 'search'] as const;

	let type = $state<string>('text');
	let placeholder = $state('Task name');
	let disabled = $state(false);
	let invalid = $state(false);
</script>

<Controls>
	{#snippet preview()}
		<div class="grid w-full max-w-sm gap-1.5">
			<Label for="catalog-input-preview">Label</Label>
			<Input
				id="catalog-input-preview"
				type={type as (typeof TYPES)[number]}
				{placeholder}
				{disabled}
				aria-invalid={invalid}
				aria-describedby={invalid ? 'catalog-input-error' : undefined}
			/>
			{#if invalid}
				<p id="catalog-input-error" class="text-sm text-destructive">This field is required.</p>
			{/if}
		</div>
	{/snippet}
	<KnobSelect label="type" options={TYPES} bind:value={type} />
	<KnobText label="placeholder" bind:value={placeholder} />
	<KnobSwitch label="disabled" bind:checked={disabled} />
	<KnobSwitch label="invalid" bind:checked={invalid} />
</Controls>

<Example title="States">
	<Input class="max-w-56" placeholder="Empty" />
	<Input class="max-w-56" value="Filled" />
	<Input class="max-w-56" value="Disabled" disabled />
	<Input class="max-w-56" value="Invalid" aria-invalid="true" />
	<Input class="max-w-56" value="A very long value that does not fit in the box at all" />
</Example>

<Example title="Types">
	{#each TYPES as item (item)}
		<Input class="max-w-56" type={item} placeholder={item} aria-label={item} />
	{/each}
	<Input class="max-w-56" type="file" aria-label="file" />
</Example>
