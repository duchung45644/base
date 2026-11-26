<script lang="ts">
	import { CalendarAgenda } from '#lib/features/calendar/index.ts';
	import { TaskList } from '#lib/features/task/index.ts';

	// Dev only, loaded on demand so the fake backend never reaches the production bundle.
	async function simulateRemoteChange(): Promise<void> {
		const mocks = await import('../../mocks/browser.ts');
		mocks.simulateRemoteChange();
	}
</script>

<h1 class="text-xl font-semibold md:col-span-2">Eios — spike</h1>
{#if import.meta.env.DEV}
	<button
		class="justify-self-start rounded bg-accent px-3 py-1 text-sm text-accent-fg md:col-span-2"
		onclick={simulateRemoteChange}
	>
		Simulate a change by someone else
	</button>
{/if}
<TaskList />
<CalendarAgenda />
