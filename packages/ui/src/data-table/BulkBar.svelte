<script lang="ts">
	import X from '@lucide/svelte/icons/x';
	import { Button } from '../button/index.ts';
	import { uiText } from '../text/uiText.svelte.ts';
	import type { BulkAction } from './dataTable.types.ts';

	interface Props {
		selectedIds: string[];
		actions: BulkAction[];
		onclear: () => void;
	}

	let { selectedIds, actions, onclear }: Props = $props();
</script>

<div class="pointer-events-none absolute inset-x-0 bottom-4 flex justify-center">
	<div
		role="toolbar"
		aria-label={uiText.current.selectedCount(selectedIds.length)}
		class="pointer-events-auto flex items-center gap-2 rounded-lg border border-border bg-popover px-3 py-2 text-sm shadow-lg"
	>
		<span class="font-medium">{uiText.current.selectedCount(selectedIds.length)}</span>
		<div class="mx-1 h-5 w-px bg-border"></div>
		{#each actions as action (action.label)}
			<Button
				size="sm"
				variant={action.tone === 'danger' ? 'destructive' : 'ghost'}
				onclick={() => action.run(selectedIds)}
			>
				{#if action.icon}<action.icon />{/if}
				{action.label}
			</Button>
		{/each}
		<Button
			size="icon-sm"
			variant="ghost"
			aria-label={uiText.current.clearSelection}
			onclick={onclear}
		>
			<X />
		</Button>
	</div>
</div>
