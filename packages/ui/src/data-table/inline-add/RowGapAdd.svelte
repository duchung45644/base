<script lang="ts">
	import Plus from '@lucide/svelte/icons/plus';
	import { uiText } from '../../text/uiText.svelte.ts';

	interface Props {
		/** y of the border inside the rows. */
		top: number;
		onadd: () => void;
	}

	let { top, onadd }: Props = $props();
</script>

<!-- The "+" at the left end of the border nearest the pointer; hovering it draws the border
     where the new row will appear. Mouse only: the keyboard adds through "Add row" in the row menu. -->
<button
	type="button"
	tabindex={-1}
	aria-label={uiText.current.addRow}
	title={uiText.current.addRow}
	data-gap-add="true"
	class="peer absolute left-1 z-20 flex size-6 -translate-y-1/2 items-center justify-center rounded-md border border-border bg-background text-foreground shadow-sm hover:bg-default"
	style:top="{top}px"
	onclick={onadd}
>
	<Plus class="size-4" />
</button>
<div
	aria-hidden="true"
	class="pointer-events-none absolute left-0 z-10 hidden h-0.5 -translate-y-1/2 bg-accent peer-hover:block"
	style:top="{top}px"
	style:width="var(--dt-width)"
></div>
