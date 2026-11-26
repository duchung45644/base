<script lang="ts">
	import { CalendarAgenda } from '#lib/features/calendar/index.ts';
	import { TaskList } from '#lib/features/task/index.ts';
</script>

<h1>Eios — spike</h1>
{#if import.meta.env.DEV}
	<button onclick={() => fetch('/__mock/remote-change', { method: 'POST' })}>
		Simulate a change by someone else
	</button>
{/if}
<TaskList />
<CalendarAgenda />
