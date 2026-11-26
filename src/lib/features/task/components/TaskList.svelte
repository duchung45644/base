<script lang="ts">
	import { m } from '#lib/core/i18n/locale.ts';
	import * as Card from '#lib/ui/card/index.ts';
	import { Checkbox } from '#lib/ui/checkbox/index.ts';
	import { Label } from '#lib/ui/label/index.ts';
	import { TaskListState } from '../state/taskListState.svelte.ts';

	const view = new TaskListState();
</script>

<Card.Root>
	<Card.Header>
		<Card.Title>{m.task_list_title()}</Card.Title>
		<Card.Action>
			<Label class="text-sm font-normal text-muted-foreground">
				<Checkbox bind:checked={view.hideDone} />
				{m.task_list_hide_done()}
			</Label>
		</Card.Action>
	</Card.Header>
	<Card.Content>
		{#if view.tasks.isPending}
			<p class="text-muted-foreground">{m.common_loading()}</p>
		{:else if view.listError}
			<p role="alert" class="text-destructive">{view.listError}</p>
		{:else}
			<ul class="space-y-2">
				{#each view.visibleTasks as task (task.id)}
					<li>
						<Label class="font-normal">
							<Checkbox
								checked={task.done}
								onCheckedChange={() => view.toggleDone(task)}
								aria-label={m.task_list_toggle_done({ title: task.title })}
							/>
							{task.title}
							<span class="text-xs text-muted-foreground">{task.dueDate}</span>
						</Label>
					</li>
				{/each}
			</ul>
		{/if}
		{#if view.toggleError}
			<p role="alert" class="mt-3 text-sm text-destructive">{view.toggleError}</p>
		{/if}
	</Card.Content>
</Card.Root>
