import { createQuery } from '@tanstack/svelte-query';
import { getTask, listTasks } from '../../../api/generated/task/client.ts';
import { getWorkspace } from '../../../core/session/session.svelte.ts';
import { taskKeys } from './keys.ts';

export function createTaskListQuery() {
	return createQuery(() => {
		const workspace = getWorkspace();
		return {
			queryKey: taskKeys.list(),
			queryFn: ({ signal }) => listTasks(workspace, {}, { signal })
		};
	});
}

/** One task by key; `key` is read inside the accessor so the query follows the URL. */
export function createTaskQuery(key: () => string) {
	return createQuery(() => {
		const workspace = getWorkspace();
		const taskKey = key();
		return {
			queryKey: taskKeys.detail(taskKey),
			queryFn: ({ signal }: { signal: AbortSignal }) => getTask(workspace, taskKey, { signal })
		};
	});
}
