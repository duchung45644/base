<script lang="ts">
	import { createTaskListQuery } from '../api/queries.ts';
	import { createToggleTaskMutation } from '../api/mutations.ts';
	import { TaskListState } from '../state/taskListState.svelte.ts';

	const tasks = createTaskListQuery();
	const toggle = createToggleTaskMutation();
	const view = new TaskListState();
</script>

<section>
	<h2>Tasks</h2>
	<label><input type="checkbox" bind:checked={view.hideDone} /> Hide done</label>

	{#if tasks.isPending}
		<p>Loading…</p>
	{:else if tasks.isError}
		<p role="alert">{tasks.error.message}</p>
	{:else}
		<ul>
			{#each view.visible(tasks.data) as task (task.id)}
				<li>
					<label>
						<input type="checkbox" checked={task.done} onchange={() => toggle.mutate(task)} />
						{task.title} <small>({task.dueDate})</small>
					</label>
				</li>
			{/each}
		</ul>
	{/if}
	{#if toggle.isError}<p role="alert">{toggle.error.message}</p>{/if}
</section>
