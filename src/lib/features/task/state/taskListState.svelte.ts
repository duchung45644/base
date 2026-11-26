import type { Task } from '../../../api/generated/spike/model/index.ts';

/** Screen state of the task list: what the user chose to see, not server data. */
export class TaskListState {
	hideDone = $state(false);

	visible(tasks: readonly Task[]): Task[] {
		return this.hideDone ? tasks.filter((t) => !t.done) : [...tasks];
	}
}
