<script lang="ts">
	import { FormField } from '@eiol/ui/form-field';
	import { Input } from '@eiol/ui/input';
	import Controls from '../../catalog/Controls.svelte';
	import Example from '../../catalog/Example.svelte';
	import KnobSwitch from '../../catalog/KnobSwitch.svelte';
	import KnobText from '../../catalog/KnobText.svelte';

	const LONG =
		'A label long enough to wrap onto a second line when the form is narrow, as a real one may';

	let label = $state('Task name');
	let description = $state('Shown in the list and in notifications.');
	let error = $state('');
	let required = $state(true);
	let disabled = $state(false);
	let name = $state('');
	let touched = $state(false);
	const nameError = $derived(name.trim().length === 0 ? 'Enter a name.' : undefined);
</script>

<Controls>
	{#snippet preview()}
		<FormField
			class="w-full max-w-sm"
			{label}
			{description}
			error={error || undefined}
			{required}
			{disabled}
		>
			{#snippet children(control)}
				<Input {...control} {disabled} placeholder="Write the task" />
			{/snippet}
		</FormField>
	{/snippet}
	<KnobText label="label" bind:value={label} />
	<KnobText label="description" bind:value={description} />
	<KnobText label="error" bind:value={error} />
	<KnobSwitch label="required" bind:checked={required} />
	<KnobSwitch label="disabled" bind:checked={disabled} />
</Controls>

<Example title="States">
	<div class="grid w-full gap-6 sm:grid-cols-2">
		<FormField label="Default">
			{#snippet children(control)}<Input {...control} />{/snippet}
		</FormField>
		<FormField label="With description" description="Visible to everyone in the project.">
			{#snippet children(control)}<Input {...control} />{/snippet}
		</FormField>
		<FormField label="Required" required>
			{#snippet children(control)}<Input {...control} />{/snippet}
		</FormField>
		<FormField
			label="Invalid"
			description="At least 3 characters."
			error="This name is already used."
		>
			{#snippet children(control)}<Input {...control} value="Ab" />{/snippet}
		</FormField>
		<FormField label="Disabled" description="Set by the workspace." disabled>
			{#snippet children(control)}<Input {...control} value="Locked" disabled />{/snippet}
		</FormField>
		<FormField label={LONG} description={LONG} error={LONG}>
			{#snippet children(control)}<Input {...control} value={LONG} />{/snippet}
		</FormField>
	</div>
</Example>

<Example title="Validate on blur">
	<FormField
		class="w-full max-w-sm"
		label="Project name"
		required
		error={touched ? nameError : undefined}
	>
		{#snippet children(control)}
			<Input {...control} bind:value={name} onblur={() => (touched = true)} />
		{/snippet}
	</FormField>
</Example>
