<script lang="ts">
	import { m } from '#lib/core/i18n/locale.ts';
	import { Badge } from '@eiol/ui/badge';
	import { TaskDetailState } from '../state/taskDetailState.svelte.ts';
	import type { Task } from '../model/task.ts';
	import type { Snippet } from 'svelte';

	interface Props {
		taskKey: string;
		/** Called when the server answers with another key: the task moved (S-P4). */
		onmoved?: (canonicalKey: string) => void;
		/** Renders the title, so the peek can put it in its dialog title. */
		heading: Snippet<[Task]>;
	}

	let { taskKey, onmoved, heading }: Props = $props();

	const view = new TaskDetailState(() => taskKey);

	$effect(() => {
		const canonical = view.task.data?.key;
		if (canonical && canonical !== taskKey) onmoved?.(canonical);
	});
</script>

{#if view.task.isPending}
	<p class="px-4 text-muted">{m.common_loading()}</p>
{:else if view.error}
	<p role="alert" class="px-4 text-danger">{view.error}</p>
{:else if view.task.data}
	{@const task = view.task.data}
	<div class="grid gap-4 px-4">
		<div>
			<span class="text-xs text-muted">{task.key}</span>
			{@render heading(task)}
		</div>
		<dl class="grid grid-cols-[max-content_1fr] gap-x-4 gap-y-2 text-sm">
			<dt class="text-muted">{m.task_detail_status()}</dt>
			<dd><Badge variant="outline">{task.status.name}</Badge></dd>
			<dt class="text-muted">{m.task_detail_assignee()}</dt>
			<dd>{task.assignee?.displayName ?? m.task_detail_unassigned()}</dd>
			<dt class="text-muted">{m.task_detail_due()}</dt>
			<dd>{view.dueDate ?? m.task_detail_no_due()}</dd>
		</dl>
		{#if task.description}
			<p class="text-sm whitespace-pre-wrap">{task.description}</p>
		{/if}
	</div>
{/if}
