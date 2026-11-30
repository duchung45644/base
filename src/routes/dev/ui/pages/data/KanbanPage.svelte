<script lang="ts">
	import { KanbanBoard, type BoardCard } from '@eiol/ui/kanban';
	import type { GroupTone } from '@eiol/ui/data-table';
	import Example from '../../catalog/Example.svelte';

	interface TaskCard extends BoardCard {
		title: string;
	}

	const COLUMNS: readonly { id: string; title: string; tone?: GroupTone }[] = [
		{ id: 'todo', title: 'To do', tone: 'neutral' },
		{ id: 'doing', title: 'In progress', tone: 'info' },
		{ id: 'review', title: 'Review', tone: 'warning' },
		{ id: 'done', title: 'Done', tone: 'success' }
	];

	let cards = $state<TaskCard[]>([
		{ id: 't1', column: 'todo', title: 'Write the brief' },
		{ id: 't2', column: 'todo', title: 'Collect feedback' },
		{ id: 't3', column: 'doing', title: 'Build the board' },
		{ id: 't4', column: 'doing', title: 'Wire keyboard moves' },
		{ id: 't5', column: 'review', title: 'Review accessibility' },
		{ id: 't6', column: 'review', title: 'Check screen reader text' },
		{ id: 't7', column: 'done', title: 'Define the data shape' },
		{ id: 't8', column: 'done', title: 'Write pure rules' }
	]);
	let lastMove = $state('');

	function moveCard(cardId: string, move: { column: string; afterId: string | null }): void {
		const card = cards.find((entry) => entry.id === cardId);
		if (!card) return;
		const without = cards.filter((entry) => entry.id !== cardId);
		const columnCards = without.filter((entry) => entry.column === move.column);
		const afterIndex = move.afterId
			? columnCards.findIndex((entry) => entry.id === move.afterId)
			: -1;
		const insertBefore = afterIndex >= 0 ? columnCards[afterIndex + 1]?.id : columnCards[0]?.id;
		const next = { ...card, column: move.column };
		if (insertBefore) {
			const index = without.findIndex((entry) => entry.id === insertBefore);
			without.splice(index, 0, next);
		} else {
			const lastInColumn = [...without].reverse().find((entry) => entry.column === move.column);
			if (lastInColumn) {
				without.splice(without.findIndex((entry) => entry.id === lastInColumn.id) + 1, 0, next);
			} else {
				without.push(next);
			}
		}
		cards = without;
		const columnTitle = COLUMNS.find((column) => column.id === move.column)?.title ?? move.column;
		lastMove = `${card.title} → ${columnTitle}`;
	}
</script>

<Example title="A small board">
	<div class="grid w-full gap-3">
		<KanbanBoard columns={COLUMNS} {cards} onmove={moveCard}>
			{#snippet card(entry: TaskCard)}
				<div class="text-sm font-medium">{entry.title}</div>
				<div class="mt-1 text-xs text-muted">{entry.id}</div>
			{/snippet}
		</KanbanBoard>
		<p class="text-xs text-muted">Last move: {lastMove || 'none yet'}</p>
		<p class="text-xs text-muted">Drag a card, or focus it and press Alt+Arrow keys.</p>
	</div>
</Example>
