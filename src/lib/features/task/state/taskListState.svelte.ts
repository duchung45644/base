import { formatErrorMessage } from '../../../core/errors/errorMessage.ts';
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

	/** Words for the last failed toggle, in the user's language; null when nothing failed. */
	toggleError = $derived(this.toggle.isError ? formatErrorMessage(this.toggle.error) : null);
	listError = $derived(this.tasks.isError ? formatErrorMessage(this.tasks.error) : null);

	toggleDone(task: Task): void {
		this.toggle.mutate(task);
	}
}
