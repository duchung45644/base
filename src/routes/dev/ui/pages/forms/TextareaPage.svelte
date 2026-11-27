<script lang="ts">
	import { FormField } from '@eiol/ui/form-field';
	import { Textarea } from '@eiol/ui/textarea';
	import Controls from '../../catalog/Controls.svelte';
	import Example from '../../catalog/Example.svelte';
	import KnobSelect from '../../catalog/KnobSelect.svelte';
	import KnobSwitch from '../../catalog/KnobSwitch.svelte';
	import KnobText from '../../catalog/KnobText.svelte';

	const LONG = Array.from(
		{ length: 8 },
		(_, index) => `Line ${index + 1}: notes from the meeting, long enough to wrap in a narrow box.`
	).join('\n');

	let autoGrow = $state(true);
	let maxRows = $state<string>('6');
	let placeholder = $state('Add a description…');
	let disabled = $state(false);
	let invalid = $state(false);
	let value = $state('');
</script>

<Controls>
	{#snippet preview()}
		<FormField
			class="w-full max-w-md"
			label="Description"
			description="Markdown is not supported yet."
			error={invalid ? 'Keep it under 2,000 characters.' : undefined}
			{disabled}
		>
			{#snippet children(control)}
				<Textarea
					{...control}
					bind:value
					{autoGrow}
					maxRows={maxRows === 'none' ? undefined : Number(maxRows)}
					{placeholder}
					{disabled}
				/>
			{/snippet}
		</FormField>
	{/snippet}
	<KnobSwitch label="autoGrow" bind:checked={autoGrow} />
	<KnobSelect label="maxRows" options={['none', '4', '6', '10']} bind:value={maxRows} />
	<KnobText label="placeholder" bind:value={placeholder} />
	<KnobSwitch label="disabled" bind:checked={disabled} />
	<KnobSwitch label="invalid" bind:checked={invalid} />
</Controls>

<Example title="States">
	<div class="grid w-full gap-6 sm:grid-cols-2">
		<FormField label="Default">
			{#snippet children(control)}<Textarea {...control} placeholder="Write here" />{/snippet}
		</FormField>
		<FormField label="Invalid" error="A reason is required.">
			{#snippet children(control)}<Textarea {...control} />{/snippet}
		</FormField>
		<FormField label="Disabled" disabled>
			{#snippet children(control)}
				<Textarea {...control} value="Read only for guests" disabled />
			{/snippet}
		</FormField>
		<FormField label="Long text, fixed height" description="Scrolls; drag the corner to resize.">
			{#snippet children(control)}<Textarea {...control} value={LONG} />{/snippet}
		</FormField>
		<FormField label="Auto-grow" description="Grows with every line.">
			{#snippet children(control)}<Textarea {...control} autoGrow rows={2} />{/snippet}
		</FormField>
		<FormField label="Auto-grow up to 4 rows" description="Then it scrolls.">
			{#snippet children(control)}
				<Textarea {...control} autoGrow maxRows={4} rows={2} value={LONG} />
			{/snippet}
		</FormField>
	</div>
</Example>
