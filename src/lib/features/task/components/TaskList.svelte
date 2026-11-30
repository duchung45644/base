<script lang="ts">
	import { flip } from 'svelte/animate';
	import { m } from '#lib/core/i18n/locale.ts';
	import * as Card from '@eiol/ui/card';
	import { MOTION_MS, prefersReducedMotion } from '@eiol/ui/cn';
	import { Checkbox } from '@eiol/ui/checkbox';
	import { Label } from '@eiol/ui/label';
	import { resolve } from '$app/paths';
	import { getWorkspace } from '#lib/core/session/session.svelte.ts';
	import { TaskListState } from '../state/taskListState.svelte.ts';

	const view = new TaskListState();

	function peekHref(key: string) {
		return resolve(`/(app)/[workspace]/tasks?task=${encodeURIComponent(key)}`, {
			workspace: getWorkspace()
		});
	}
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
					<li animate:flip={{ duration: prefersReducedMotion() ? 0 : MOTION_MS.panel }}>
						<div class="flex items-center gap-2">
							<Checkbox
								checked={view.isDone(task)}
								disabled={!view.canToggle(task)}
								onCheckedChange={() => view.toggleDone(task)}
								aria-label={m.task_list_toggle_done({ title: task.title })}
							/>
							<!-- A link, not a button: the peek is a URL (S-P7), so middle-click and copy work. -->
							<a class="hover:underline" href={peekHref(task.key)}>{task.title}</a>
							<span class="text-xs text-muted">{task.dueDate}</span>
						</div>
					</li>
				{/each}
			</ul>
		{/if}
		{#if view.toggleError}
			<p role="alert" class="mt-3 text-sm text-danger">{view.toggleError}</p>
		{/if}
	</Card.Content>
</Card.Root>
