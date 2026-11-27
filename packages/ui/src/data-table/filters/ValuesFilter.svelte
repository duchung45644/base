<script lang="ts">
	import { Checkbox } from '../../checkbox/index.ts';
	import { Input } from '../../input/index.ts';
	import { uiText } from '../../text/uiText.svelte.ts';
	import type { FacetEntry } from '../header/columnControls.svelte.ts';
	import { foldText } from '../../text/index.ts';

	// A 'values' filter: the distinct values with their counts; checked values are kept.
	// Select all / none act on the values the search shows.
	interface Props {
		entries: FacetEntry[];
		selected: string[];
		onchange: (next: string[]) => void;
	}

	let { entries, selected, onchange }: Props = $props();

	let search = $state('');
	const chosen = $derived(new Set(selected));
	const shown = $derived(
		search.trim() === ''
			? entries
			: entries.filter((entry) => foldText(entry.label).includes(foldText(search.trim())))
	);

	function toggle(key: string, on: boolean): void {
		onchange(on ? [...selected, key] : selected.filter((other) => other !== key));
	}

	function selectShown(on: boolean): void {
		const keys = new Set(shown.map((entry) => entry.key));
		const rest = selected.filter((key) => !keys.has(key));
		onchange(on ? [...rest, ...keys] : rest);
	}
</script>

<div class="grid gap-2">
	<Input
		bind:value={search}
		class="h-8"
		placeholder={uiText.current.search}
		aria-label={uiText.current.search}
	/>
	<div class="flex gap-3 text-xs">
		<button type="button" class="text-primary hover:underline" onclick={() => selectShown(true)}>
			{uiText.current.selectAll}
		</button>
		<button type="button" class="text-primary hover:underline" onclick={() => selectShown(false)}>
			{uiText.current.selectNone}
		</button>
	</div>
	<ul class="grid max-h-60 gap-0.5 overflow-y-auto" aria-label={uiText.current.filter}>
		{#each shown as entry (entry.key)}
			<li>
				<label
					class="flex cursor-pointer items-center gap-2 rounded-md px-1.5 py-1 hover:bg-muted"
					data-facet={entry.key}
				>
					<Checkbox
						aria-label={entry.label}
						checked={chosen.has(entry.key)}
						onCheckedChange={(on) => toggle(entry.key, on === true)}
					/>
					<span class="min-w-0 flex-1 truncate">{entry.label}</span>
					<span class="text-xs text-muted-foreground tabular-nums" data-facet-count>
						{entry.count}
					</span>
				</label>
			</li>
		{/each}
	</ul>
</div>
