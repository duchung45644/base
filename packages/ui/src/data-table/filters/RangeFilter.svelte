<script lang="ts">
	import { Input } from '../../input/index.ts';
	import { uiText } from '../../text/uiText.svelte.ts';

	// A 'dateRange' (YYYY-MM-DD) or 'numberRange' filter: two optional, inclusive bounds.
	type Range = { from?: string; to?: string } | { min?: number; max?: number };

	interface Props {
		kind: 'dateRange' | 'numberRange';
		value: Range | undefined;
		onchange: (next: Range) => void;
	}

	let { kind, value, onchange }: Props = $props();

	const dates = $derived(kind === 'dateRange');
	const bounds = $derived.by(() => {
		const range = (value ?? {}) as Record<string, string | number | undefined>;
		return dates ? [range.from, range.to] : [range.min, range.max];
	});

	function update(index: 0 | 1, raw: string): void {
		const next = [...bounds];
		next[index] = raw === '' ? undefined : dates ? raw : Number(raw);
		onchange(
			dates
				? { from: next[0] as string | undefined, to: next[1] as string | undefined }
				: { min: next[0] as number | undefined, max: next[1] as number | undefined }
		);
	}
</script>

<div class="grid grid-cols-2 gap-2">
	{#each [uiText.current.from, uiText.current.to] as label, index (label)}
		<label class="grid gap-1 text-xs text-muted-foreground">
			{label}
			<Input
				type={dates ? 'date' : 'number'}
				class="h-8"
				value={bounds[index] ?? ''}
				oninput={(event: Event) =>
					update(index as 0 | 1, (event.currentTarget as HTMLInputElement).value)}
			/>
		</label>
	{/each}
</div>
