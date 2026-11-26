<script lang="ts">
	import { CalendarAgendaState } from '../state/calendarAgendaState.svelte.ts';

	const view = new CalendarAgendaState();
</script>

<section class="rounded-lg border border-border bg-surface-raised p-4">
	<h2 class="mb-2 text-lg font-semibold">Calendar</h2>
	{#if view.events.isPending}
		<p>Loading…</p>
	{:else if view.events.isError}
		<p role="alert" class="text-danger">{view.events.error.message}</p>
	{:else}
		<ul class="space-y-1">
			{#each view.events.data as event (event.id)}
				<li>{event.date} — {event.label}</li>
			{/each}
		</ul>
		<p class="mt-2 text-xs text-fg-muted">Fetched {view.fetchedAt}</p>
	{/if}
</section>
