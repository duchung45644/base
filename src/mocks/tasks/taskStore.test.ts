import { describe, expect, it } from 'vitest';
import { createTaskStore, STATUSES, type SeedTask } from './taskStore.ts';

const ME = 'user-1';
const PEOPLE = [
	{ id: ME, displayName: 'Me' },
	{ id: 'user-2', displayName: 'Nguyễn Văn An' }
];

function seed(count: number, extra: Partial<SeedTask> = {}): SeedTask[] {
	return Array.from({ length: count }, (_, i) => ({
		id: `tsk_${i + 1}`,
		key: `T-${i + 1}`,
		title: `Task ${i + 1}`,
		status: STATUSES[0],
		watcherIds: [],
		rank: String((i + 1) * 1000).padStart(10, '0'),
		version: '1',
		createdAt: '2026-11-30T08:00:00Z',
		updatedAt: '2026-11-30T08:00:00Z',
		reporterId: ME,
		...extra
	}));
}

const storeOf = (tasks: SeedTask[]) =>
	createTaskStore({ prefix: 'T', callerId: ME, people: PEOPLE, seed: tasks });

describe('listTasks', () => {
	it('pages by cursor with no overlap and no gap', () => {
		const store = storeOf(seed(5));
		const first = store.listTasks({ limit: 2 });
		const second = store.listTasks({ limit: 2, cursor: first.nextCursor });
		const last = store.listTasks({ limit: 2, cursor: second.nextCursor });
		const keys = [...first.items, ...second.items, ...last.items].map((task) => task.key);
		expect(keys).toEqual(['T-1', 'T-2', 'T-3', 'T-4', 'T-5']);
		expect(last.nextCursor).toBeUndefined();
	});

	it('filters by me, status and text', () => {
		const tasks = seed(3);
		tasks[1].assignee = PEOPLE[0];
		tasks[2].status = STATUSES[2];
		const store = storeOf(tasks);
		expect(store.listTasks({ assignee: 'me' }).items.map((t) => t.key)).toEqual(['T-2']);
		expect(store.listTasks({ status: ['st_done'] }).items.map((t) => t.key)).toEqual(['T-3']);
		expect(store.listTasks({ q: 'task 1' }).items.map((t) => t.key)).toEqual(['T-1']);
	});

	it('sorts by due date with undated tasks last', () => {
		const tasks = seed(3);
		tasks[0].dueDate = '2026-12-05';
		tasks[2].dueDate = '2026-12-01';
		const keys = storeOf(tasks)
			.listTasks({ sort: 'dueDate' })
			.items.map((t) => t.key);
		expect(keys).toEqual(['T-3', 'T-1', 'T-2']);
	});
});

describe('updateTask', () => {
	it('bumps the version and refuses a stale If-Match with 412', () => {
		const store = storeOf(seed(1));
		const first = store.updateTask('T-1', { title: 'Renamed' }, '1');
		expect(first.ok && first.value.version).toBe('2');
		expect(store.updateTask('T-1', { title: 'Again' }, '1')).toMatchObject({
			ok: false,
			status: 412,
			error: 'TASK_VERSION_CHANGED'
		});
	});

	it('changes nothing when any field is refused', () => {
		const store = storeOf(seed(1));
		const refused = store.updateTask('T-1', { statusId: 'st_doing', title: '  ' }, '1');
		expect(refused).toMatchObject({ ok: false, status: 400 });
		const task = store.getTask('T-1');
		expect(task.ok && [task.value.status.id, task.value.version]).toEqual(['st_todo', '1']);
	});

	it('allows only the listed transitions', () => {
		const store = storeOf(seed(1, { status: STATUSES[2] }));
		const task = store.getTask('T-1');
		expect(task.ok && task.value.allowedTransitions.map((s) => s.id)).toEqual(['st_todo']);
		expect(store.updateTask('T-1', { statusId: 'st_doing' }, '1')).toMatchObject({
			status: 403,
			error: 'TASK_TRANSITION_NOT_ALLOWED'
		});
	});

	it('refuses a read-only task, which also says so in can', () => {
		const store = storeOf(seed(1, { isReadOnly: true }));
		const task = store.getTask('T-1');
		expect(task.ok && task.value.can).toMatchObject({ view: true, edit: false, delete: false });
		expect(store.updateTask('T-1', { title: 'x' }, '1')).toMatchObject({
			status: 403,
			error: 'TASK_EDIT_FORBIDDEN'
		});
	});

	it('assigns only workspace members', () => {
		const store = storeOf(seed(1));
		expect(store.updateTask('T-1', { assigneeId: 'stranger' }, '1')).toMatchObject({ status: 400 });
		const assigned = store.updateTask('T-1', { assigneeId: 'user-2' }, '1');
		expect(assigned.ok && assigned.value.assignee?.displayName).toBe('Nguyễn Văn An');
	});

	it('moves a task between two others by rank', () => {
		const store = storeOf(seed(3));
		store.updateTask('T-3', { afterKey: 'T-1' }, '1');
		expect(store.listTasks().items.map((t) => t.key)).toEqual(['T-1', 'T-3', 'T-2']);
		store.updateTask('T-2', { afterKey: null }, '1');
		expect(store.listTasks().items.map((t) => t.key)).toEqual(['T-2', 'T-1', 'T-3']);
	});
});

describe('createTask', () => {
	it('returns the first task again for a repeated Idempotency-Key', () => {
		const store = storeOf([]);
		const first = store.createTask({ title: 'New' }, 'key-1');
		const again = store.createTask({ title: 'New' }, 'key-1');
		expect(first.ok && again.ok && again.value.key).toBe(first.ok && first.value.key);
		expect(store.listTasks().items).toHaveLength(1);
	});
});

describe('deleteTask', () => {
	it('lets only the reporter delete', () => {
		const store = storeOf(
			seed(2, {}).map((t, i) => (i === 1 ? { ...t, reporterId: 'user-2' } : t))
		);
		expect(store.deleteTask('T-2')).toMatchObject({ status: 403, error: 'TASK_DELETE_FORBIDDEN' });
		expect(store.deleteTask('T-1')).toMatchObject({ ok: true });
		expect(store.getTask('T-1')).toMatchObject({ status: 404 });
	});
});
