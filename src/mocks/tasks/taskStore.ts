// In-memory Task API for the fake backend, kept free of HTTP so its rules are unit-tested:
// cursor pages, If-Match versions, idempotent create, server-computed `can` and transitions.
// The HTTP layer (taskHandlers.ts) only maps these results to responses.
import type {
	ApiErrorError,
	CreateTaskRequest,
	ListTasksParams,
	Task,
	TaskCan,
	TaskPage,
	TaskPerson,
	TaskStatus,
	UpdateTaskRequest
} from '../../lib/api/generated/task/model/index.ts';

export type StoreResult<T> =
	{ ok: true; value: T } | { ok: false; status: number; error: ApiErrorError };

interface StoredTask extends Omit<Task, 'can' | 'allowedTransitions'> {
	/** The task's reporter; only they (or an admin, not modelled) may delete it (PM-P9). */
	reporterId: string;
	/** Mock-only: a task the caller may view but not change, to exercise can.edit = false. */
	isReadOnly?: boolean;
	/** Mock-only: every update fails like this (a task deleted meanwhile, a server crash), to
	 * exercise rollback and error reporting on a task that still looks editable. */
	refusal?: { status: number; error: string };
}

export const STATUSES: readonly TaskStatus[] = [
	{ id: 'st_todo', name: 'To do', category: 'todo' },
	{ id: 'st_doing', name: 'In progress', category: 'in_progress' },
	{ id: 'st_done', name: 'Done', category: 'done' },
	{ id: 'st_cancelled', name: 'Cancelled', category: 'cancelled' }
];
/** A closed task reopens to "To do" first; it never jumps straight back to work in progress. */
const TRANSITIONS: Record<string, readonly string[]> = {
	st_todo: ['st_doing', 'st_done', 'st_cancelled'],
	st_doing: ['st_todo', 'st_done', 'st_cancelled'],
	st_done: ['st_todo'],
	st_cancelled: ['st_todo']
};
const RANK_STEP = 1000;
const RANK_WIDTH = 10;
const DEFAULT_LIMIT = 50;

const formatRank = (value: number): string => String(value).padStart(RANK_WIDTH, '0');
const fail = <T>(status: number, error: ApiErrorError): StoreResult<T> => ({
	ok: false,
	status,
	error
});

export interface TaskStoreOptions {
	prefix: string;
	callerId: string;
	/** Workspace members; an assignee must be one. */
	people: readonly TaskPerson[];
	seed?: readonly StoredTask[];
}

export function createTaskStore({ prefix, callerId, people, seed = [] }: TaskStoreOptions) {
	const tasks: StoredTask[] = seed.map((task) => ({ ...task }));
	const createdByKey = new Map<string, Task>();
	let nextNumber = tasks.length + 1;
	let clock = Date.parse('2026-11-30T08:00:00Z');

	const now = (): string => new Date((clock += 1000)).toISOString();
	const statusOf = (id: string | undefined) => STATUSES.find((status) => status.id === id);
	const byRank = (a: StoredTask, b: StoredTask) => a.rank.localeCompare(b.rank);

	function canOf(task: StoredTask): TaskCan {
		const canChange = !task.isReadOnly;
		return {
			view: true,
			edit: canChange,
			assign: canChange,
			review: false,
			delete: canChange && task.reporterId === callerId
		};
	}

	function present(task: StoredTask): Task {
		// Listed field by field, so the mock-only fields never leak and a new spec field fails tsc here.
		const { id, key, title, description, status, assignee, watcherIds, dueDate } = task;
		const { rank, version, createdAt, updatedAt } = task;
		return {
			...{ id, key, title, description, status, assignee, watcherIds, dueDate },
			...{ rank, version, createdAt, updatedAt },
			can: canOf(task),
			allowedTransitions: task.isReadOnly
				? []
				: STATUSES.filter((status) => TRANSITIONS[task.status.id]?.includes(status.id))
		};
	}

	// ponytail: integer ranks with gaps, renumbered when a gap closes; LexoRank strings if the
	// mock ever needs thousands of moves.
	function rankAfter(afterKey: string | null | undefined): string {
		const sorted = [...tasks].sort(byRank);
		const index = afterKey ? sorted.findIndex((task) => task.key === afterKey) : -1;
		const before = index >= 0 ? Number(sorted[index].rank) : 0;
		const after = sorted[index + 1] ? Number(sorted[index + 1].rank) : before + 2 * RANK_STEP;
		if (after - before < 2) {
			sorted.forEach((task, i) => (task.rank = formatRank((i + 1) * RANK_STEP)));
			return rankAfter(afterKey);
		}
		return formatRank(Math.floor((before + after) / 2));
	}

	function find(key: string): StoredTask | undefined {
		return tasks.find((task) => task.key === key);
	}

	function listTasks(params: ListTasksParams = {}): TaskPage {
		const query = params.q?.trim().toLowerCase();
		const assignee = params.assignee === 'me' ? callerId : params.assignee;
		const matches = tasks.filter(
			(task) =>
				(!assignee || task.assignee?.id === assignee) &&
				(!params.status?.length || params.status.includes(task.status.id)) &&
				(!params.dueBefore || (task.dueDate !== undefined && task.dueDate < params.dueBefore)) &&
				(!query || `${task.key} ${task.title}`.toLowerCase().includes(query))
		);
		const sort = params.sort ?? 'rank';
		const field = sort.replace('-', '') as 'rank' | 'dueDate' | 'updatedAt';
		const direction = sort.startsWith('-') ? -1 : 1;
		// Missing values sort last either way; key breaks ties so pages never overlap.
		matches.sort((a, b) => {
			const left = a[field] ?? '￿';
			const right = b[field] ?? '￿';
			return (left.localeCompare(right) || a.key.localeCompare(b.key)) * direction;
		});
		const start = params.cursor ? Number(params.cursor) : 0;
		const limit = params.limit ?? DEFAULT_LIMIT;
		const end = start + limit;
		return {
			items: matches.slice(start, end).map(present),
			nextCursor: end < matches.length ? String(end) : undefined
		};
	}

	function getTask(key: string): StoreResult<Task> {
		const task = find(key);
		return task ? { ok: true, value: present(task) } : fail(404, 'TASK_NOT_FOUND');
	}

	function createTask(body: CreateTaskRequest, idempotencyKey: string): StoreResult<Task> {
		const earlier = createdByKey.get(idempotencyKey);
		if (earlier) return { ok: true, value: earlier };
		if (!body.title?.trim()) return fail(400, 'VALIDATION_FAILED');
		const status = statusOf(body.statusId ?? STATUSES[0].id);
		if (!status) return fail(400, 'VALIDATION_FAILED');
		const stamp = now();
		const task: StoredTask = {
			id: `tsk_${prefix}_${nextNumber}`,
			key: `${prefix}-${nextNumber++}`,
			title: body.title.trim(),
			description: body.description,
			status,
			watcherIds: [],
			dueDate: body.dueDate,
			rank: rankAfter(body.afterKey),
			version: '1',
			createdAt: stamp,
			updatedAt: stamp,
			reporterId: callerId
		};
		tasks.push(task);
		const created = present(task);
		createdByKey.set(idempotencyKey, created);
		return { ok: true, value: created };
	}

	function updateTask(key: string, changes: UpdateTaskRequest, ifMatch: string): StoreResult<Task> {
		const task = find(key);
		if (!task) return fail(404, 'TASK_NOT_FOUND');
		if (task.refusal) {
			return { ok: false, status: task.refusal.status, error: task.refusal.error as ApiErrorError };
		}
		if (ifMatch !== task.version) return fail(412, 'TASK_VERSION_CHANGED');
		const can = canOf(task);
		if (!can.edit) return fail(403, 'TASK_EDIT_FORBIDDEN');
		if (changes.assigneeId !== undefined && !can.assign) return fail(403, 'TASK_ASSIGN_FORBIDDEN');
		// Everything is checked before anything is written: a refused PATCH changes nothing.
		const status = changes.statusId === undefined ? task.status : statusOf(changes.statusId);
		if (
			!status ||
			(status.id !== task.status.id && !TRANSITIONS[task.status.id]?.includes(status.id))
		) {
			return fail(403, 'TASK_TRANSITION_NOT_ALLOWED');
		}
		const title = changes.title === undefined ? task.title : changes.title.trim();
		const assignee =
			changes.assigneeId === undefined
				? task.assignee
				: people.find((member) => member.id === changes.assigneeId);
		if (!title || (changes.assigneeId && !assignee)) return fail(400, 'VALIDATION_FAILED');

		task.status = status;
		task.title = title;
		task.assignee = assignee;
		if (changes.description !== undefined) task.description = changes.description ?? undefined;
		if (changes.dueDate !== undefined) task.dueDate = changes.dueDate ?? undefined;
		if (changes.watcherIds !== undefined) task.watcherIds = [...changes.watcherIds];
		if (changes.afterKey !== undefined) task.rank = rankAfter(changes.afterKey);
		task.version = String(Number(task.version) + 1);
		task.updatedAt = now();
		return { ok: true, value: present(task) };
	}

	function deleteTask(key: string): StoreResult<null> {
		const index = tasks.findIndex((task) => task.key === key);
		if (index < 0) return fail(404, 'TASK_NOT_FOUND');
		if (!canOf(tasks[index]).delete) return fail(403, 'TASK_DELETE_FORBIDDEN');
		tasks.splice(index, 1);
		return { ok: true, value: null };
	}

	return { listTasks, getTask, createTask, updateTask, deleteTask };
}

export type TaskStore = ReturnType<typeof createTaskStore>;
export type SeedTask = StoredTask;
