<script lang="ts">
	import { m } from '#lib/core/i18n/locale.ts';
	import * as Card from '#lib/ui/card/index.ts';
	import { CalendarAgendaState } from '../state/calendarAgendaState.svelte.ts';

	const view = new CalendarAgendaState();
</script>

<Card.Root>
	<Card.Header>
		<Card.Title>{m.calendar_agenda_title()}</Card.Title>
	</Card.Header>
	<Card.Content>
		{#if view.events.isPending}
			<p class="text-muted-foreground">{m.common_loading()}</p>
		{:else if view.error}
			<p role="alert" class="text-destructive">{view.error}</p>
		{:else}
			<ul class="space-y-1">
				{#each view.events.data as event (event.id)}
					<li>{event.date} — {event.label}</li>
				{/each}
			</ul>
			<p class="mt-3 text-xs text-muted-foreground">
				{m.calendar_agenda_fetched_at({ time: view.fetchedAt })}
			</p>
		{/if}
	</Card.Content>
</Card.Root>
