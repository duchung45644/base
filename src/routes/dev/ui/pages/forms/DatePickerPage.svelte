<script lang="ts">
	import { DatePicker, DateRangePicker, type DateRange } from '@eiol/ui/date-picker';
	import { FormField } from '@eiol/ui/form-field';
	import Controls from '../../catalog/Controls.svelte';
	import Example from '../../catalog/Example.svelte';
	import KnobSwitch from '../../catalog/KnobSwitch.svelte';
	import KnobText from '../../catalog/KnobText.svelte';

	const LONG = 'Expected delivery date agreed with the customer in the signed contract';

	let value = $state<string | null>('2026-11-27');
	let min = $state('2026-11-01');
	let max = $state('2026-12-31');
	let clearable = $state(true);
	let disabled = $state(false);
	let invalid = $state(false);
	let typedError = $state<string>();
	let due = $state<string | null>(null);
	let dueError = $state<string>();
	let range = $state<DateRange>({ start: '2026-11-24', end: '2026-11-28' });
	let rangeError = $state<string>();
</script>

<Controls>
	{#snippet preview()}
		<div class="grid w-full max-w-xs gap-2">
			<FormField
				label="Due date"
				description="Within the sprint."
				error={typedError ?? (invalid ? 'Pick a due date.' : undefined)}
				{disabled}
			>
				{#snippet children(control)}
					<DatePicker
						{...control}
						bind:value
						bind:typedError
						min={min || undefined}
						max={max || undefined}
						{clearable}
						{disabled}
					/>
				{/snippet}
			</FormField>
			<output class="text-xs text-muted-foreground" aria-label="Playground value">
				{value ?? 'null'}
			</output>
		</div>
	{/snippet}
	<KnobText label="min (ISO)" bind:value={min} />
	<KnobText label="max (ISO)" bind:value={max} />
	<KnobSwitch label="clearable" bind:checked={clearable} />
	<KnobSwitch label="disabled" bind:checked={disabled} />
	<KnobSwitch label="invalid" bind:checked={invalid} />
</Controls>

<Example title="Single date: states">
	<div class="grid w-full gap-6 sm:grid-cols-2">
		<FormField label="Start date" required error={dueError}>
			{#snippet children(control)}
				<DatePicker {...control} bind:value={due} bind:typedError={dueError} />
			{/snippet}
		</FormField>
		<FormField label="Invalid" error="The date is in the past.">
			{#snippet children(control)}<DatePicker {...control} value="2026-01-05" />{/snippet}
		</FormField>
		<FormField label="Disabled" disabled>
			{#snippet children(control)}
				<DatePicker {...control} value="2026-11-27" disabled />
			{/snippet}
		</FormField>
		<FormField label={LONG}>
			{#snippet children(control)}<DatePicker {...control} value="2026-12-31" />{/snippet}
		</FormField>
	</div>
</Example>

<Example title="Date range">
	<div class="grid w-full gap-6 sm:grid-cols-2">
		<FormField label="Sprint" group description="Start and end, inclusive." error={rangeError}>
			{#snippet children(control)}
				<DateRangePicker {...control} bind:value={range} bind:typedError={rangeError} />
			{/snippet}
		</FormField>
		<FormField label="Leave (this year only)" group>
			{#snippet children(control)}
				<DateRangePicker {...control} min="2026-01-01" max="2026-12-31" />
			{/snippet}
		</FormField>
		<FormField label="Disabled range" group disabled>
			{#snippet children(control)}
				<DateRangePicker {...control} value={{ start: '2026-11-01', end: '2026-11-30' }} disabled />
			{/snippet}
		</FormField>
	</div>
</Example>
