<script lang="ts">
	import { CalendarAgenda } from '#lib/features/calendar/index.ts';
	import { TaskList } from '#lib/features/task/index.ts';
	import { Button } from '#lib/ui/button/index.ts';

	// Dev only, loaded on demand so the fake backend never reaches the production bundle.
	async function simulateRemoteChange(): Promise<void> {
		const mocks = await import('../../../mocks/browser.ts');
		mocks.simulateRemoteChange();
	}
</script>

<h1 class="text-xl font-semibold md:col-span-2">Eios — spike</h1>
{#if import.meta.env.DEV}
	<Button variant="outline" class="justify-self-start md:col-span-2" onclick={simulateRemoteChange}>
		Simulate a change by someone else
	</Button>
{/if}
<TaskList />
<CalendarAgenda />
