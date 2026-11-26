import { createQuery } from '@tanstack/svelte-query';
import { listTasks } from '../../../api/generated/spike/client.ts';
import { taskKeys } from './keys.ts';

export function createTaskListQuery() {
	return createQuery(() => ({
		queryKey: taskKeys.list(),
		queryFn: ({ signal }) => listTasks({ signal })
	}));
}
