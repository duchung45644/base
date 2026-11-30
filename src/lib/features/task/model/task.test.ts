import { describe, expect, it } from 'vitest';
import { findToggleTarget, parseDueDate, type Task, type TaskStatus } from './task.ts';

const TODO: TaskStatus = { id: 'st_todo', name: 'To do', category: 'todo' };
const DOING: TaskStatus = { id: 'st_doing', name: 'Doing', category: 'in_progress' };
const DONE: TaskStatus = { id: 'st_done', name: 'Done', category: 'done' };

const taskWith = (status: TaskStatus, allowedTransitions: TaskStatus[]) =>
	({ status, allowedTransitions }) as Pick<Task, 'status' | 'allowedTransitions'> as Task;

describe('findToggleTarget', () => {
	it('ticks an open task to the done status the server allows', () => {
		expect(findToggleTarget(taskWith(TODO, [DOING, DONE]))).toBe(DONE);
	});

	it('unticks a done task back to a todo status', () => {
		expect(findToggleTarget(taskWith(DONE, [TODO]))).toBe(TODO);
	});

	it('has no target when the server allows neither', () => {
		expect(findToggleTarget(taskWith(TODO, [DOING]))).toBeNull();
		expect(findToggleTarget(taskWith(DONE, []))).toBeNull();
	});
});

describe('parseDueDate', () => {
	it('keeps the calendar day in every time zone', () => {
		const date = parseDueDate('2026-12-01');
		expect([date.getFullYear(), date.getMonth(), date.getDate()]).toEqual([2026, 11, 1]);
	});
});
