<script lang="ts">
	import { Button } from '../../button/index.ts';
	import { uiText } from '../../text/uiText.svelte.ts';

	// Shown while a header filter is on: how many rows it keeps and the way to clear them all;
	// with `noMatches`, the body's message when the filters keep no row.
	interface Props {
		shown?: number;
		/** undefined when the server filters and the table cannot know the total. */
		total?: number;
		noMatches?: boolean;
		onclear: () => void;
	}

	let { shown = 0, total, noMatches = false, onclear }: Props = $props();
</script>

{#if noMatches}
	<div
		class="flex min-h-32 flex-col items-center justify-center gap-2 p-6 text-sm text-muted-foreground"
		data-no-matches="true"
	>
		{uiText.current.noMatches}
		<Button size="sm" variant="outline" onclick={onclear}>{uiText.current.clearFilters}</Button>
	</div>
{:else}
	<div class="flex items-center gap-3 pb-2 text-xs text-muted-foreground" data-filter-bar="true">
		{#if total !== undefined}<span>{uiText.current.filteredCount(shown, total)}</span>{/if}
		<button type="button" class="text-primary hover:underline" onclick={onclear}>
			{uiText.current.clearFilters}
		</button>
	</div>
{/if}
