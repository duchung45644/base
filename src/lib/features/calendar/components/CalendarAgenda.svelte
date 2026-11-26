<script lang="ts">
	import { createCalendarEventsQuery } from '../api/queries.ts';

	const events = createCalendarEventsQuery();
</script>

<section>
	<h2>Calendar</h2>
	{#if events.isPending}
		<p>Loading…</p>
	{:else if events.isError}
		<p role="alert">{events.error.message}</p>
	{:else}
		<ul>
			{#each events.data as event (event.id)}
				<li>{event.date} — {event.label}</li>
			{/each}
		</ul>
		<p><small>Fetched {events.dataUpdatedAt ? new Date(events.dataUpdatedAt).toLocaleTimeString() : ''}</small></p>
	{/if}
</section>
