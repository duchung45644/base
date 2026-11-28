<script lang="ts">
	import Plus from '@lucide/svelte/icons/plus';
	import { uiText } from '../../text/uiText.svelte.ts';
	import { ROW_HEIGHT_PX, SELECTION_COLUMN_PX } from '../body/layout.ts';

	interface Props {
		domId: string;
		level: number | undefined;
		/** aria-rowindex: 1-based, the header row is 1. */
		rowIndex: number;
		selectable: boolean;
		active: boolean;
		top: number;
		onadd: () => void;
	}

	let { domId, level, rowIndex, selectable, active, top, onadd }: Props = $props();
</script>

<!-- Stands in an empty table or empty group; Enter on it (via the grid) or a click adds. -->
<div
	id={domId}
	role="row"
	aria-level={level}
	aria-rowindex={rowIndex}
	data-active={active}
	class="absolute left-0 flex items-center border-b border-separator/50 bg-surface text-sm data-[active=true]:bg-default"
	style:width="var(--dt-width)"
	style:height="{ROW_HEIGHT_PX}px"
	style:transform="translateY({top}px)"
>
	<div role="gridcell" style:padding-left="{(selectable ? SELECTION_COLUMN_PX : 0) + 8}px">
		<button
			type="button"
			tabindex={-1}
			class="flex items-center gap-1 rounded-md px-2 py-1 text-muted hover:bg-default hover:text-foreground"
			onclick={onadd}
		>
			<Plus class="size-4" />
			{uiText.current.addRow}
		</button>
	</div>
</div>
