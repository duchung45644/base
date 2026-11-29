import { createMutation } from '@tanstack/svelte-query';
import { updateTask } from '../../../api/generated/spike/client.ts';
import type { Task } from '../model/task.ts';
import { emitDomainEvent } from '../../../core/events/bus.ts';
import { queryClient } from '../../../core/query/queryClient.ts';
import { getWorkspace } from '../../../core/session/session.svelte.ts';
import { taskKeys } from './keys.ts';

/** Toggles done with an optimistic update; rolls back when the server refuses. */
export function createToggleTaskMutation() {
	return createMutation(() => ({
		mutationFn: (task: Task) => updateTask(getWorkspace(), task.id, { done: !task.done }),
		onMutate: async (task: Task) => {
			const key = taskKeys.list();
			await queryClient.cancelQueries({ queryKey: key });
			const previous = queryClient.getQueryData<Task[]>(key);
			queryClient.setQueryData<Task[]>(key, (list) =>
				list?.map((t) => (t.id === task.id ? { ...t, done: !t.done } : t))
			);
			return { key, previous };
		},
		onError: (_error, _task, context) => {
			if (context) queryClient.setQueryData(context.key, context.previous);
		},
		onSuccess: (task: Task) => emitDomainEvent('task.updated', { id: task.id })
	}));
}
