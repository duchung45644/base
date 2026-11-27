<script lang="ts">
	import { Combobox, MultiCombobox, type ComboboxOption } from '@eiol/ui/combobox';
	import { FormField } from '@eiol/ui/form-field';
	import { foldText } from '@eiol/ui/text';
	import Controls from '../../catalog/Controls.svelte';
	import Example from '../../catalog/Example.svelte';
	import KnobSwitch from '../../catalog/KnobSwitch.svelte';

	const NAMES = [
		'Nguyễn Văn An',
		'Trần Thị Bình',
		'Lê Hoàng Cường',
		'Phạm Thu Đào',
		'Hoàng Minh Đức',
		'Vũ Ngọc Hà',
		'Đặng Quốc Huy',
		'Bùi Thanh Lan',
		'Đỗ Mai Linh',
		'Ngô Gia Long'
	];
	const PEOPLE: ComboboxOption[] = NAMES.map((label, index) => ({
		value: `u${index + 1}`,
		label,
		description: `user${index + 1}@eiol.ai`
	}));
	const LABELS: ComboboxOption[] = [
		{ value: 'bug', label: 'Bug' },
		{ value: 'feature', label: 'Feature' },
		{ value: 'design', label: 'Design' },
		{ value: 'backend', label: 'Backend' },
		{ value: 'archived', label: 'Archived', disabled: true },
		{
			value: 'long',
			label: 'A label with a name long enough to be cut off in the list and in the chip'
		}
	];

	let value = $state<string | null>(null);
	let multiple = $state(false);
	let values = $state<string[]>(['bug']);
	let clearable = $state(true);
	let disabled = $state(false);
	let invalid = $state(false);
	let failSearch = $state(false);
	let assignee = $state<string | null>(null);

	/** Stands in for an API call: answers after 400 ms, or fails when the knob says so. */
	function searchPeople(query: string, signal: AbortSignal): Promise<ComboboxOption[]> {
		return new Promise((resolve, reject) => {
			const timer = setTimeout(() => {
				if (failSearch) reject(new Error('Search failed'));
				else resolve(PEOPLE.filter((person) => foldText(person.label).includes(foldText(query))));
			}, 400);
			signal.addEventListener('abort', () => clearTimeout(timer));
		});
	}
</script>

<Controls>
	{#snippet preview()}
		<div class="grid w-full max-w-xs gap-2">
			<FormField
				label={multiple ? 'Labels' : 'Assignee'}
				description="Type to search; accents optional."
				error={invalid ? 'Pick at least one.' : undefined}
				{disabled}
			>
				{#snippet children(control)}
					{#if multiple}
						<MultiCombobox
							{...control}
							bind:value={values}
							options={LABELS}
							{clearable}
							{disabled}
							placeholder="Add labels"
						/>
					{:else}
						<Combobox
							{...control}
							bind:value
							options={PEOPLE}
							{clearable}
							{disabled}
							placeholder="Pick a person"
						/>
					{/if}
				{/snippet}
			</FormField>
			<output class="text-xs text-muted-foreground" aria-label="Playground value">
				{multiple ? values.join(', ') : (value ?? 'null')}
			</output>
		</div>
	{/snippet}
	<KnobSwitch label="multiple" bind:checked={multiple} />
	<KnobSwitch label="clearable" bind:checked={clearable} />
	<KnobSwitch label="disabled" bind:checked={disabled} />
	<KnobSwitch label="invalid" bind:checked={invalid} />
	<KnobSwitch label="async search fails" bind:checked={failSearch} />
</Controls>

<Example title="States">
	<div class="grid w-full gap-6 sm:grid-cols-2">
		<FormField label="Reviewer" required>
			{#snippet children(control)}<Combobox {...control} options={PEOPLE} />{/snippet}
		</FormField>
		<FormField label="Invalid" error="This person left the project.">
			{#snippet children(control)}<Combobox {...control} options={PEOPLE} value="u3" />{/snippet}
		</FormField>
		<FormField label="Disabled" disabled>
			{#snippet children(control)}
				<Combobox {...control} options={PEOPLE} value="u1" disabled />
			{/snippet}
		</FormField>
		<FormField label="Long text">
			{#snippet children(control)}
				<MultiCombobox {...control} options={LABELS} value={['long', 'design', 'backend']} />
			{/snippet}
		</FormField>
	</div>
</Example>

<Example title="Async search">
	<FormField
		class="w-full max-w-xs"
		label="Assignee (server search)"
		description="Searches as you type, 400 ms per answer."
	>
		{#snippet children(control)}
			<Combobox {...control} bind:value={assignee} search={searchPeople} clearable />
		{/snippet}
	</FormField>
</Example>
