<script lang="ts">
	import { Progress, type ProgressTone } from '@eiol/ui/progress';
	import Controls from '../../catalog/Controls.svelte';
	import Example from '../../catalog/Example.svelte';
	import KnobSelect from '../../catalog/KnobSelect.svelte';
	import KnobSwitch from '../../catalog/KnobSwitch.svelte';

	const TONES = ['default', 'success', 'warning', 'destructive'] as const;

	let value = $state<string>('60');
	let tone = $state<string>('default');
	let isIndeterminate = $state(false);
</script>

<Controls>
	{#snippet preview()}
		<div class="grid w-full max-w-sm gap-2">
			<div class="flex justify-between text-sm">
				<span id="playground-progress">Uploading report.pdf</span>
				{#if !isIndeterminate}<span class="text-muted-foreground">{value}%</span>{/if}
			</div>
			<Progress
				value={isIndeterminate ? null : Number(value)}
				tone={tone as ProgressTone}
				aria-labelledby="playground-progress"
			/>
		</div>
	{/snippet}
	<KnobSelect label="value" options={['0', '25', '60', '100']} bind:value />
	<KnobSelect label="tone" options={TONES} bind:value={tone} />
	<KnobSwitch label="indeterminate" bind:checked={isIndeterminate} />
</Controls>

<Example title="Tones carry meaning: done, at risk, failed">
	<div class="grid w-full max-w-sm gap-3">
		{#each TONES as each, index (each)}
			<Progress value={25 * (index + 1)} tone={each} aria-label={`${each} ${25 * (index + 1)}%`} />
		{/each}
	</div>
</Example>

<Example title="Indeterminate: the end is not known yet">
	<Progress value={null} class="max-w-sm" aria-label="Importing" />
</Example>
