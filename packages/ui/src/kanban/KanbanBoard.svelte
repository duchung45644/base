<script lang="ts" generics="T extends BoardCard">
	// A board of columns; cards move by drag or Alt+Arrows. The board never reorders by itself:
	// the caller updates `cards` (optimistically) and the board re-renders.
	import type { Snippet } from 'svelte';
	import { flip } from 'svelte/animate';
	import { SvelteMap } from 'svelte/reactivity';
	import { fade } from 'svelte/transition';
	import { cn, MOTION_MS, prefersReducedMotion } from '../cn/index.ts';
	import type { GroupTone } from '../data-table/index.ts';
	import { GROUP_TONE_CLASSES } from '../data-table/tree/groupTone.ts';
	import { uiText } from '../text/index.ts';
	import { buildBoardMove, buildKeyboardMove, type BoardCard } from './boardMove.ts';

	interface Column {
		id: string;
		title: string;
		tone?: GroupTone;
	}

	interface Props {
		columns: readonly Column[];
		cards: readonly T[];
		card: Snippet<[T]>;
		onmove: (cardId: string, move: { column: string; afterId: string | null }) => void;
		canMove?: (card: T) => boolean;
		class?: string;
	}

	let { columns, cards, card, onmove, canMove, class: className }: Props = $props();

	let draggedId = $state<string | null>(null);
	let hoveredColumnId = $state<string | null>(null);
	let announcement = $state('');
	let cardElements = new SvelteMap<string, HTMLElement>();

	function cardsIn(columnId: string): T[] {
		return cards.filter((entry) => entry.column === columnId);
	}

	function isMovable(entry: T): boolean {
		return canMove ? canMove(entry) : true;
	}

	function registerCard(node: HTMLElement, id: string) {
		cardElements.set(id, node);
		return {
			destroy() {
				if (cardElements.get(id) === node) cardElements.delete(id);
			}
		};
	}

	function dropIndex(columnId: string, y: number, movingId: string): number {
		const columnCards = cardsIn(columnId).filter((entry) => entry.id !== movingId);
		let index = columnCards.length;
		for (let i = 0; i < columnCards.length; i++) {
			const element = cardElements.get(columnCards[i].id);
			if (!element) continue;
			const rect = element.getBoundingClientRect();
			if (y < rect.top + rect.height / 2) {
				index = i;
				break;
			}
		}
		return index;
	}

	function handleDragStart(event: DragEvent, entry: T): void {
		if (!isMovable(entry)) {
			event.preventDefault();
			return;
		}
		draggedId = entry.id;
		event.dataTransfer?.setData('text/plain', entry.id);
		if (event.dataTransfer) event.dataTransfer.effectAllowed = 'move';
	}

	function handleDragOver(event: DragEvent, columnId: string): void {
		if (!draggedId) return;
		event.preventDefault();
		if (event.dataTransfer) event.dataTransfer.dropEffect = 'move';
		hoveredColumnId = columnId;
	}

	function handleDrop(event: DragEvent, columnId: string): void {
		event.preventDefault();
		const movingId = draggedId ?? event.dataTransfer?.getData('text/plain') ?? null;
		draggedId = null;
		hoveredColumnId = null;
		if (!movingId) return;
		const moving = cards.find((entry) => entry.id === movingId);
		if (!moving || !isMovable(moving)) return;
		const index = dropIndex(columnId, event.clientY, movingId);
		const move = buildBoardMove(cards, movingId, columnId, index);
		onmove(movingId, move);
		announce(movingId, columnId);
	}

	function handleDragEnd(): void {
		draggedId = null;
		hoveredColumnId = null;
	}

	function announce(cardId: string, columnId: string): void {
		const movedCard = cards.find((entry) => entry.id === cardId);
		const column = columns.find((entry) => entry.id === columnId);
		if (!movedCard || !column) return;
		// The card title is not in BoardCard; callers name cards in their snippet. Fall back to id.
		const label = (movedCard as BoardCard & { title?: string }).title ?? cardId;
		announcement = uiText.current.moveCard(label, column.title);
	}

	function handleKeyDown(event: KeyboardEvent, entry: T): void {
		if (!event.altKey) return;
		const key = event.key;
		if (key !== 'ArrowLeft' && key !== 'ArrowRight' && key !== 'ArrowUp' && key !== 'ArrowDown') {
			return;
		}
		if (!isMovable(entry)) return;
		const move = buildKeyboardMove(
			cards,
			columns.map((column) => column.id),
			entry.id,
			key
		);
		if (!move) return;
		event.preventDefault();
		onmove(entry.id, move);
		announce(entry.id, move.column);
		// Focus stays on the card after the caller re-renders.
		queueMicrotask(() => cardElements.get(entry.id)?.focus());
	}
</script>

<div class={cn('flex gap-3 overflow-x-auto', className)}>
	{#each columns as column (column.id)}
		{@const columnCards = cardsIn(column.id)}
		<section
			class={cn(
				'rounded-box flex min-w-72 flex-1 flex-col border border-default bg-default/30',
				hoveredColumnId === column.id && 'bg-default/50'
			)}
			aria-label={uiText.current.columnCount(column.title, columnCards.length)}
			ondragover={(event) => handleDragOver(event, column.id)}
			ondrop={(event) => handleDrop(event, column.id)}
		>
			<header class="flex items-center gap-2 border-b border-default px-3 py-2">
				{#if column.tone}
					<span
						class={cn('size-2 shrink-0 rounded-full', GROUP_TONE_CLASSES[column.tone])}
						aria-hidden="true"
					></span>
				{/if}
				<h3 class="text-sm font-medium">{column.title}</h3>
				<span class="ms-auto text-xs text-muted">{columnCards.length}</span>
			</header>
			<ul class="flex min-h-24 flex-1 flex-col gap-2 p-2" role="list">
				{#each columnCards as entry (entry.id)}
					{@const movable = isMovable(entry)}
					<!-- svelte-ignore a11y_no_noninteractive_tabindex, a11y_no_noninteractive_element_interactions -->
					<li
						use:registerCard={entry.id}
						draggable={movable ? 'true' : undefined}
						tabindex="0"
						role="listitem"
						animate:flip={{ duration: prefersReducedMotion() ? 0 : MOTION_MS.panel }}
						in:fade={{ duration: prefersReducedMotion() ? 0 : MOTION_MS.fast }}
						out:fade={{ duration: prefersReducedMotion() ? 0 : MOTION_MS.fast }}
						class={cn(
							'rounded-field border border-default bg-default p-3 outline-none focus-visible:ring-2 focus-visible:ring-focus',
							movable && 'cursor-grab active:cursor-grabbing',
							draggedId === entry.id && 'opacity-50'
						)}
						ondragstart={(event) => handleDragStart(event, entry)}
						ondragend={handleDragEnd}
						onkeydown={(event) => handleKeyDown(event, entry)}
					>
						{@render card(entry)}
					</li>
				{/each}
			</ul>
		</section>
	{/each}
</div>
<div class="sr-only" aria-live="polite" aria-atomic="true">{announcement}</div>
