<script lang="ts">
	import { TaskListState } from '../state/taskListState.svelte.ts';

	const view = new TaskListState();
</script>

<section class="rounded-lg border border-border bg-surface-raised p-4">
	<h2 class="mb-2 text-lg font-semibold">Tasks</h2>
	<label class="text-sm text-fg-muted">
		<input type="checkbox" bind:checked={view.hideDone} /> Hide done
	</label>

	{#if view.tasks.isPending}
		<p>Loading…</p>
	{:else if view.tasks.isError}
		<p role="alert" class="text-danger">{view.tasks.error.message}</p>
	{:else}
		<ul class="mt-2 space-y-1">
			{#each view.visibleTasks as task (task.id)}
				<li>
					<label class="flex items-center gap-2">
						<input type="checkbox" checked={task.done} onchange={() => view.toggleDone(task)} />
						{task.title} <small class="text-fg-muted">({task.dueDate})</small>
					</label>
				</li>
			{/each}
		</ul>
	{/if}
	{#if view.toggle.isError}
		<p role="alert" class="mt-2 text-sm text-danger">{view.toggle.error.message}</p>
	{/if}
</section>
