// The task feature's view of a task. Today it is the API shape; if the screen ever needs a
// different one, the mapping lives here and nothing above model/ changes.
import type { Task, TaskStatus } from '../../../api/generated/task/model/index.ts';

export type { Task, TaskPage, TaskStatus } from '../../../api/generated/task/model/index.ts';

/** A due date is a calendar day, not an instant: parsed as local midnight so no time zone
 * moves it to the day before. */
export function parseDueDate(dueDate: string): Date {
	const [year, month, day] = dueDate.split('-').map(Number);
	return new Date(year, month - 1, day);
}

export function isDone(task: Task): boolean {
	return task.status.category === 'done';
}

/** Where ticking the checkbox moves the task: to a done status, or back to a todo one. Only
 * statuses the server allows (allowedTransitions); null when the checkbox cannot change it. */
export function findToggleTarget(task: Task): TaskStatus | null {
	const wanted = isDone(task) ? 'todo' : 'done';
	return task.allowedTransitions.find((status) => status.category === wanted) ?? null;
}
