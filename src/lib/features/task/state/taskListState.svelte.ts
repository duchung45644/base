import type { Task } from '../model/task.ts';
import { createToggleTaskMutation } from '../api/mutations.ts';
import { createTaskListQuery } from '../api/queries.ts';

/**
 * Everything the task list screen needs: server data (through api/) plus what the user chose
 * to see. Components read this and never touch api/ themselves.
 * Construct it during component initialisation — queries need the component context.
 */
export class TaskListState {
	readonly tasks = createTaskListQuery();
	readonly toggle = createToggleTaskMutation();
	hideDone = $state(false);

	visibleTasks = $derived.by((): Task[] => {
		const all = this.tasks.data ?? [];
		return this.hideDone ? all.filter((t) => !t.done) : all;
	});

	toggleDone(task: Task): void {
		this.toggle.mutate(task);
	}
}
