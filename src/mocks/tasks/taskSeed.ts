// The fake backend's starting tasks. Titles are what the e2e tests look for.
import type { TaskPerson } from '../../lib/api/generated/task/model/index.ts';
import { STATUSES, type SeedTask } from './taskStore.ts';

const [TODO, , DONE] = STATUSES;
const CREATED = '2026-11-25T08:00:00Z';

function seedTask(
	prefix: string,
	n: number,
	title: string,
	dueDate: string,
	extra: Partial<SeedTask> = {}
): SeedTask {
	return {
		id: `tsk_${prefix}_${n}`,
		key: `${prefix}-${n}`,
		title,
		status: TODO,
		watcherIds: [],
		dueDate,
		rank: String(n * 1000).padStart(10, '0'),
		version: '1',
		createdAt: CREATED,
		updatedAt: CREATED,
		reporterId: 'user-1',
		...extra
	};
}

export function buildSeed(workspace: string, people: readonly TaskPerson[]): SeedTask[] {
	const me = people.find((person) => person.id === 'user-1');
	if (workspace === 'acme') {
		return [
			seedTask('ACME', 1, 'Write the spike', '2026-11-27', { assignee: me }),
			seedTask('ACME', 2, 'Review the structure', '2026-11-28', { status: DONE }),
			// Deleted by someone else after the list loaded: the update answers 404.
			seedTask('ACME', 3, 'Locked task (update fails)', '2026-11-30', {
				refusal: { status: 404, error: 'TASK_NOT_FOUND' }
			}),
			seedTask('ACME', 4, 'Read-only task', '2026-12-03', {
				isReadOnly: true,
				reporterId: 'user-2'
			})
		];
	}
	if (workspace === 'globex') {
		return [
			seedTask('GLX', 1, 'Globex onboarding', '2026-12-01'),
			seedTask('GLX', 2, 'Broken task (server error)', '2026-12-02', {
				refusal: { status: 500, error: 'INTERNAL' }
			})
		];
	}
	return [];
}
