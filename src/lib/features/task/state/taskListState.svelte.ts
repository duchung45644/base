import { formatErrorMessage } from '../../../core/errors/errorMessage.ts';
import { findToggleTarget, isDone, type Task } from '../model/task.ts';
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
		const all = this.tasks.data?.items ?? [];
		return this.hideDone ? all.filter((t) => !isDone(t)) : all;
	});

	/** Words for the last failed toggle, in the user's language; null when nothing failed. */
	toggleError = $derived(this.toggle.isError ? formatErrorMessage(this.toggle.error) : null);
	listError = $derived(this.tasks.isError ? formatErrorMessage(this.tasks.error) : null);

	isDone(task: Task): boolean {
		return isDone(task);
	}

	/** The server's answer, not a guess: no done/todo status in allowedTransitions → disabled. */
	canToggle(task: Task): boolean {
		return task.can.edit && findToggleTarget(task) !== null;
	}

	toggleDone(task: Task): void {
		this.toggle.mutate(task);
	}
}
