<script lang="ts">
	import { m } from '#lib/core/i18n/locale.ts';
	import * as Card from '@eiol/ui/card';
	import { CalendarAgendaState } from '../state/calendarAgendaState.svelte.ts';

	const view = new CalendarAgendaState();
</script>

<Card.Root>
	<Card.Header>
		<Card.Title>{m.calendar_agenda_title()}</Card.Title>
	</Card.Header>
	<Card.Content>
		{#if view.events.isPending}
			<p class="text-muted">{m.common_loading()}</p>
		{:else if view.error}
			<p role="alert" class="text-danger">{view.error}</p>
		{:else}
			<ul class="space-y-1">
				{#each view.events.data as event (event.id)}
					<li>{event.date} — {event.label}</li>
				{/each}
			</ul>
			<p class="mt-3 text-xs text-muted">
				{m.calendar_agenda_fetched_at({ time: view.fetchedAt })}
			</p>
		{/if}
	</Card.Content>
</Card.Root>
