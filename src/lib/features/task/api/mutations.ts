import { createMutation } from '@tanstack/svelte-query';
import { updateTask } from '../../../api/generated/task/client.ts';
import { findToggleTarget, type Task, type TaskPage } from '../model/task.ts';
import { emitDomainEvent } from '../../../core/events/bus.ts';
import { queryClient } from '../../../core/query/queryClient.ts';
import { getWorkspace } from '../../../core/session/session.svelte.ts';
import { taskKeys } from './keys.ts';

/** Ticks a task done or back to todo with an optimistic update; rolls back when the server
 * refuses. If-Match carries the version the user saw, so a task changed meanwhile answers 412
 * instead of being overwritten. */
export function createToggleTaskMutation() {
	return createMutation(() => ({
		mutationFn: (task: Task) => {
			const target = findToggleTarget(task);
			if (!target) throw new Error(`Task ${task.key} has no toggle target`);
			return updateTask(
				getWorkspace(),
				task.key,
				{ statusId: target.id },
				{ 'If-Match': task.version }
			);
		},
		onMutate: async (task: Task) => {
			const key = taskKeys.list();
			await queryClient.cancelQueries({ queryKey: key });
			const previous = queryClient.getQueryData<TaskPage>(key);
			const target = findToggleTarget(task);
			if (target) {
				queryClient.setQueryData<TaskPage>(
					key,
					(page) =>
						page && {
							...page,
							items: page.items.map((t) => (t.id === task.id ? { ...t, status: target } : t))
						}
				);
			}
			return { key, previous };
		},
		onError: (_error, _task, context) => {
			if (!context) return;
			queryClient.setQueryData(context.key, context.previous);
			// A refusal means the list is stale (new version, changed can): fetch the server's truth.
			void queryClient.invalidateQueries({ queryKey: context.key });
		},
		onSuccess: (task: Task) => emitDomainEvent('task.updated', { id: task.id })
	}));
}
