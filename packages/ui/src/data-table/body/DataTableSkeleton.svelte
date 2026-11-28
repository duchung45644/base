<script lang="ts">
	import { Skeleton } from '../../skeleton/index.ts';
	import { uiText } from '../../text/uiText.svelte.ts';
	import { ROW_HEIGHT_PX } from './layout.ts';

	/** Placeholder rows: enough to fill a typical viewport without a layout jump. */
	const PLACEHOLDER_ROWS = 8;

	let { columnCount }: { columnCount: number } = $props();
	const placeholderRows = Array.from({ length: PLACEHOLDER_ROWS }, (_v, index) => index);
</script>

<!-- First load only: later loads keep the previous rows on screen, dimmed. -->
<div role="rowgroup" data-testid="dt-skeleton">
	{#each placeholderRows as index (index)}
		<div
			role="row"
			class="grid items-center border-b border-separator/50 bg-surface"
			style:grid-template-columns="var(--dt-columns)"
			style:width="var(--dt-width)"
			style:height="{ROW_HEIGHT_PX}px"
		>
			{#each Array.from({ length: Math.max(1, columnCount) }, (_v, i) => i) as cell (cell)}
				<div role="gridcell" class="px-3">
					<Skeleton class="h-3 w-3/4 motion-reduce:animate-none" />
				</div>
			{/each}
		</div>
	{/each}
	<span class="sr-only">{uiText.current.loadingRows}</span>
</div>
