import { createQuery } from '@tanstack/svelte-query';
import { listTasks } from '../../../api/generated/task/client.ts';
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
