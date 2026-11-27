<script lang="ts">
	import { Input } from '../../input/index.ts';
	import { uiText } from '../../text/uiText.svelte.ts';
	import type { InlineCreate } from './inlineCreate.svelte.ts';
	import { INDENT_PX, ROW_HEIGHT_PX, SELECTION_COLUMN_PX } from '../body/layout.ts';

	interface Props {
		domId: string;
		level: number | undefined;
		/** aria-rowindex: 1-based, the header row is 1. */
		rowIndex: number;
		depth: number;
		selectable: boolean;
		top: number;
		create: InlineCreate;
		/** Esc, or leaving it empty: the input closes and focus goes back to the grid. */
		onclose: () => void;
	}

	let { domId, level, rowIndex, depth, selectable, top, create, onclose }: Props = $props();

	let input = $state<HTMLInputElement | null>(null);
	// Focused once mounted, so the next keystroke types into it.
	$effect(() => input?.focus());

	function handleKeydown(event: KeyboardEvent): void {
		// Typing is the input's own business: the grid must not move or select on these keys.
		event.stopPropagation();
		if (event.key === 'Enter') {
			event.preventDefault();
			void create.submit();
		} else if (event.key === 'Escape') {
			event.preventDefault();
			onclose();
		}
	}
</script>

<!-- The inline "new row": Enter saves and keeps it open below the new row. -->
<div
	id={domId}
	role="row"
	aria-level={level}
	aria-rowindex={rowIndex}
	data-input-row="true"
	class="absolute left-0 flex items-center gap-2 border-b border-border bg-background pr-3 text-sm"
	style:width="var(--dt-width)"
	style:height="{ROW_HEIGHT_PX}px"
	style:transform="translateY({top}px)"
>
	<div
		role="gridcell"
		class="flex min-w-0 flex-1 items-center gap-2"
		style:padding-left="{(selectable ? SELECTION_COLUMN_PX : 0) + depth * INDENT_PX + 12}px"
	>
		<Input
			bind:ref={input}
			bind:value={create.text}
			class="h-7 max-w-md"
			placeholder={uiText.current.newRowPlaceholder}
			aria-label={uiText.current.newRowPlaceholder}
			aria-invalid={create.failed || undefined}
			onkeydown={handleKeydown}
			onblur={() => {
				if (!create.text.trim() && !create.saving) onclose();
			}}
		/>
		{#if create.failed}
			<span role="alert" class="truncate text-xs text-destructive">
				{uiText.current.createFailed}
			</span>
		{/if}
	</div>
</div>
