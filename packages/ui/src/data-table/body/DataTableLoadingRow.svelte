<script lang="ts">
	import { uiText } from '../../text/uiText.svelte.ts';
	import { INDENT_PX, ROW_HEIGHT_PX, SELECTION_COLUMN_PX } from './layout.ts';

	interface Props {
		domId: string;
		level: number;
		/** aria-rowindex: 1-based, the header row is 1. */
		rowIndex: number;
		depth: number;
		selectable: boolean;
		top: number;
	}

	let { domId, level, rowIndex, depth, selectable, top }: Props = $props();
</script>

<!-- Stands in for children that are being loaded. -->
<div
	id={domId}
	role="row"
	aria-level={level}
	aria-rowindex={rowIndex}
	class="absolute left-0 flex items-center border-b border-separator/50 bg-surface text-sm text-muted"
	style:width="var(--dt-width)"
	style:height="{ROW_HEIGHT_PX}px"
	style:transform="translateY({top}px)"
>
	<div
		role="gridcell"
		class="px-3"
		style:padding-left="{(selectable ? SELECTION_COLUMN_PX : 0) + depth * INDENT_PX + 12}px"
	>
		{uiText.current.loading}
	</div>
</div>
