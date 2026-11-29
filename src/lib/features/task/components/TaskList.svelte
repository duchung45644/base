<script lang="ts">
	import { m } from '#lib/core/i18n/locale.ts';
	import * as Card from '@eiol/ui/card';
	import { Checkbox } from '@eiol/ui/checkbox';
	import { Label } from '@eiol/ui/label';
	import { TaskListState } from '../state/taskListState.svelte.ts';

	const view = new TaskListState();
</script>

<Card.Root>
	<Card.Header>
		<Card.Title>{m.task_list_title()}</Card.Title>
		<Card.Action>
			<Label class="text-sm font-normal text-muted">
				<Checkbox bind:checked={view.hideDone} />
				{m.task_list_hide_done()}
			</Label>
		</Card.Action>
	</Card.Header>
	<Card.Content>
		{#if view.tasks.isPending}
			<p class="text-muted">{m.common_loading()}</p>
		{:else if view.listError}
			<p role="alert" class="text-danger">{view.listError}</p>
		{:else}
			<ul class="space-y-2">
				{#each view.visibleTasks as task (task.id)}
					<li>
						<Label class="font-normal">
							<Checkbox
								checked={view.isDone(task)}
								disabled={!view.canToggle(task)}
								onCheckedChange={() => view.toggleDone(task)}
								aria-label={m.task_list_toggle_done({ title: task.title })}
							/>
							{task.title}
							<span class="text-xs text-muted">{task.dueDate}</span>
						</Label>
					</li>
				{/each}
			</ul>
		{/if}
		{#if view.toggleError}
			<p role="alert" class="mt-3 text-sm text-danger">{view.toggleError}</p>
		{/if}
	</Card.Content>
</Card.Root>
