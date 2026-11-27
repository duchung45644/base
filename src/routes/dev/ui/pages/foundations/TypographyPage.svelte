<script lang="ts">
	import Example from '../../catalog/Example.svelte';

	const SIZES = ['text-xs', 'text-sm', 'text-base', 'text-lg', 'text-xl', 'text-2xl', 'text-3xl'];
	const WEIGHTS = ['font-normal', 'font-medium', 'font-semibold', 'font-bold'];
	const TONES = [
		'text-foreground',
		'text-muted-foreground',
		'text-primary',
		'text-destructive',
		'text-success',
		'text-warning',
		'text-info'
	];
	const SAMPLE = 'Kế hoạch quý — Quarterly plan 123';
</script>

<Example title="Sizes">
	<div class="grid gap-2">
		{#each SIZES as size (size)}
			<p class={size}><code class="mr-3 text-xs text-muted-foreground">{size}</code>{SAMPLE}</p>
		{/each}
	</div>
</Example>

<Example title="Weights">
	<div class="grid gap-2">
		{#each WEIGHTS as weight (weight)}
			<p class={weight}>
				<code class="mr-3 text-xs font-normal text-muted-foreground">{weight}</code>{SAMPLE}
			</p>
		{/each}
	</div>
</Example>

<Example title="Tones">
	<div class="grid gap-2">
		{#each TONES as tone (tone)}
			<p class={tone}>{tone}</p>
		{/each}
	</div>
</Example>

<Example title="Numbers and code">
	<p class="tabular-nums">tabular-nums: 1,111.11 · 9,999.99</p>
	<code class="rounded bg-muted px-1.5 py-0.5 font-mono text-sm">font-mono</code>
</Example>
