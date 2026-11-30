import { formatErrorMessage } from '../../../core/errors/errorMessage.ts';
import { formatDate } from '../../../core/i18n/locale.ts';
import { createTaskQuery } from '../api/queries.ts';
import { parseDueDate } from '../model/task.ts';

/**
 * One task, for the peek and the full page alike. Construct it during component
 * initialisation — the query needs the component context.
 */
export class TaskDetailState {
	readonly task: ReturnType<typeof createTaskQuery>;

	// Created in the constructor, not as a field: class fields run before a constructor's
	// parameters exist, and the query reads the key at once.
	constructor(key: () => string) {
		this.task = createTaskQuery(key);
	}

	// Getters over the query's reactive state: they follow it like $derived would.
	get error(): string | null {
		return this.task.isError ? formatErrorMessage(this.task.error) : null;
	}

	get dueDate(): string | null {
		const due = this.task.data?.dueDate;
		return due ? formatDate(parseDueDate(due)) : null;
	}
}
