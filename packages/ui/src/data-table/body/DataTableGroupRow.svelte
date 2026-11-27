<script lang="ts">
	import ChevronRight from '@lucide/svelte/icons/chevron-right';
	import Plus from '@lucide/svelte/icons/plus';
	import { Badge } from '../../badge/index.ts';
	import { Checkbox } from '../../checkbox/index.ts';
	import { uiText } from '../../text/uiText.svelte.ts';
	import type { GroupTone } from './flattenRows.ts';
	import { GROUP_TONE_CLASSES } from '../tree/groupTone.ts';
	import { ROW_HEIGHT_PX } from './layout.ts';

	interface Props {
		domId: string;
		label: string;
		tone: GroupTone;
		count: number;
		total: number | undefined;
		collapsed: boolean;
		/** Place among the groups, for aria-posinset / aria-setsize. */
		position: number;
		groupCount: number;
		/** aria-rowindex: 1-based, the header row is 1. */
		rowIndex: number;
		selectable: boolean;
		/** How many of the group's rows are selected, out of `rowCount`. */
		selectedCount: number;
		rowCount: number;
		active: boolean;
		top: number;
		onactivate: () => void;
		ontoggle: () => void;
		onselect: (selected: boolean) => void;
		/** Set when rows can be added: the "+" opens the input at the end of the group. */
		onadd?: () => void;
	}

	let {
		domId,
		label,
		tone,
		count,
		total,
		collapsed,
		position,
		groupCount,
		rowIndex,
		selectable,
		selectedCount,
		rowCount,
		active,
		top,
		onactivate,
		ontoggle,
		onselect,
		onadd
	}: Props = $props();

	const allSelected = $derived(rowCount > 0 && selectedCount === rowCount);
</script>

<!-- A group header spans the whole row; the grid's key handler folds it (Enter, arrows) and
     Space selects its rows when the table is selectable. -->
<!-- svelte-ignore a11y_click_events_have_key_events -->
<div
	id={domId}
	role="row"
	tabindex={-1}
	aria-level={1}
	aria-expanded={!collapsed}
	aria-setsize={groupCount}
	aria-posinset={position}
	aria-rowindex={rowIndex}
	aria-keyshortcuts={onadd ? 'Shift+Enter' : undefined}
	data-group-row="true"
	data-active={active}
	class="absolute left-0 flex cursor-pointer items-center border-b border-border bg-muted/50 text-sm hover:bg-muted data-[active=true]:bg-accent"
	style:width="var(--dt-width)"
	style:height="{ROW_HEIGHT_PX}px"
	style:transform="translateY({top}px)"
	onpointerdown={onactivate}
	onclick={ontoggle}
>
	{#if selectable}
		<div
			role="gridcell"
			class="sticky left-0 z-1 flex w-10 shrink-0 items-center justify-center bg-inherit"
		>
			<Checkbox
				aria-label={uiText.current.selectGroup(label)}
				checked={allSelected}
				indeterminate={selectedCount > 0 && !allSelected}
				tabindex={-1}
				onclick={(event: MouseEvent) => event.stopPropagation()}
				onCheckedChange={() => onselect(!allSelected)}
			/>
		</div>
	{/if}
	<div
		role="gridcell"
		class="sticky flex min-w-0 {selectable ? 'left-10' : 'left-0'} items-center gap-2 px-3"
	>
		<ChevronRight
			class="size-4 shrink-0 text-muted-foreground transition-transform {collapsed
				? ''
				: 'rotate-90'}"
			aria-hidden="true"
		/>
		<Badge class="max-w-64 {GROUP_TONE_CLASSES[tone]}" data-testid="group-label">
			<span class="truncate">{label}</span>
		</Badge>
		{#if onadd}
			<button
				type="button"
				tabindex={-1}
				aria-label={uiText.current.addRow}
				data-testid="group-add"
				class="flex size-6 shrink-0 items-center justify-center rounded-md text-muted-foreground hover:bg-background hover:text-foreground"
				onclick={(event) => {
					event.stopPropagation();
					onadd();
				}}
			>
				<Plus class="size-4" aria-hidden="true" />
			</button>
		{/if}
		<span class="text-xs text-muted-foreground" data-testid="group-count">
			{total !== undefined && total !== count ? `${count}/${total}` : count}
		</span>
	</div>
</div>
