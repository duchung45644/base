// Dev-only fake backend for the spike. It plays the backend contract: tokens carry the
// workspace, every change is pushed as a realtime event, errors carry machine codes.
// Built on the orval-generated handlers so the mocks cannot drift from the spec.
import { http, HttpResponse, ws } from 'msw';
import {
	getListCalendarEventsMockHandler,
	getListMembersMockHandler,
	getListTasksMockHandler,
	getUpdateTaskMockHandler
} from '../lib/api/generated/spike/client.msw.ts';
import type { Task } from '../lib/api/generated/spike/model/index.ts';
import { FAILING_MEMBER_QUERY, listMatchingMembers } from './members.ts';

const USER_ID = 'user-1';
export const WORKSPACES = ['acme', 'globex'] as const;
/** A task whose update the fake server refuses, to exercise optimistic rollback. */
const LOCKED_TASK_ID = 'acme-3';
/** A task whose update crashes the fake server (500), to exercise error reporting. */
const BROKEN_TASK_ID = 'globex-2';
/** Sentry envelopes the app sent, in order — read by e2e through /__mock/sentry-events. */
const sentryEnvelopes: string[] = [];

const tasksByWorkspace: Record<string, Task[]> = {
	acme: [
		{ id: 'acme-1', title: 'Write the spike', done: false, dueDate: '2026-11-27' },
		{ id: 'acme-2', title: 'Review the structure', done: true, dueDate: '2026-11-28' },
		{ id: LOCKED_TASK_ID, title: 'Locked task (update fails)', done: false, dueDate: '2026-11-30' }
	],
	globex: [
		{ id: 'globex-1', title: 'Globex onboarding', done: false, dueDate: '2026-12-01' },
		{ id: BROKEN_TASK_ID, title: 'Broken task (server error)', done: false, dueDate: '2026-12-02' }
	]
};

let currentWorkspace: string = WORKSPACES[0];

function base64Url(value: object): string {
	return btoa(JSON.stringify(value)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function tokenFor(workspaceId: string): string {
	return `${base64Url({ alg: 'none' })}.${base64Url({ sub: USER_ID, workspaceId })}.`;
}

function workspaceOf(request: Request): string | null {
	const token = request.headers.get('Authorization')?.replace('Bearer ', '');
	const payload = token?.split('.')[1];
	if (!payload) return null;
	const claims = JSON.parse(atob(payload.replace(/-/g, '+').replace(/_/g, '/'))) as {
		workspaceId: string;
	};
	return claims.workspaceId;
}

const unauthenticated = () =>
	HttpResponse.json({ error: 'UNAUTHENTICATED', message: 'No token' }, { status: 401 });

const realtime = ws.link(`${location.origin.replace(/^http/, 'ws')}/api/realtime`);

function pushTaskUpdated(workspaceId: string, id: string): void {
	realtime.broadcast(JSON.stringify({ type: 'task.updated', entity: 'task', id, workspaceId }));
}

export const handlers = [
	http.post('*/api/auth/refresh', () =>
		HttpResponse.json({ accessToken: tokenFor(currentWorkspace) })
	),

	http.post('*/api/auth/switch-workspace', async ({ request }) => {
		const { workspaceId } = (await request.json()) as { workspaceId: string };
		currentWorkspace = workspaceId;
		return HttpResponse.json({ accessToken: tokenFor(workspaceId) });
	}),

	http.get('*/api/tasks', ({ request }) => {
		const workspace = workspaceOf(request);
		return workspace ? undefined : unauthenticated();
	}),
	getListTasksMockHandler(({ request }) => tasksByWorkspace[workspaceOf(request) ?? ''] ?? []),

	http.patch('*/api/tasks/:taskId', ({ params }) =>
		params.taskId === LOCKED_TASK_ID
			? HttpResponse.json(
					{ error: 'TASK_NOT_FOUND', message: 'Locked in the mock' },
					{ status: 404 }
				)
			: params.taskId === BROKEN_TASK_ID
				? HttpResponse.json({ error: 'INTERNAL', message: 'Crashed in the mock' }, { status: 500 })
				: undefined
	),
	getUpdateTaskMockHandler(async ({ request, params }) => {
		const workspace = workspaceOf(request) ?? '';
		const changes = (await request.json()) as Partial<Task>;
		const list = tasksByWorkspace[workspace] ?? [];
		const index = list.findIndex((t) => t.id === params.taskId);
		list[index] = { ...list[index], ...changes };
		pushTaskUpdated(workspace, list[index].id);
		return list[index];
	}),

	getListCalendarEventsMockHandler(({ request }) =>
		(tasksByWorkspace[workspaceOf(request) ?? ''] ?? [])
			.filter((t) => !t.done)
			.map((t) => ({ id: `ev-${t.id}`, taskId: t.id, date: t.dueDate, label: t.title }))
	),

	http.get('*/api/members', ({ request }) => {
		if (!workspaceOf(request)) return unauthenticated();
		return new URL(request.url).searchParams.get('q') === FAILING_MEMBER_QUERY
			? HttpResponse.json({ error: 'INTERNAL', message: 'Search failed' }, { status: 500 })
			: undefined;
	}),
	getListMembersMockHandler(({ request }) => {
		const url = new URL(request.url);
		const limit = Number(url.searchParams.get('limit') ?? 20);
		return listMatchingMembers(
			workspaceOf(request) ?? '',
			USER_ID,
			url.searchParams.get('q') ?? '',
			limit
		);
	}),

	// Mock-only: someone else completes a task, so the change arrives through realtime alone.
	http.post('*/__mock/remote-change', () => {
		const open = tasksByWorkspace[currentWorkspace].find((t) => !t.done && t.id !== LOCKED_TASK_ID);
		if (open) {
			open.done = true;
			pushTaskUpdated(currentWorkspace, open.id);
		}
		return new HttpResponse(null, { status: 204 });
	}),

	// Stands in for Sentry's ingest endpoint (e2e builds use VITE_SENTRY_DSN on this origin).
	http.post('*/api/:projectId/envelope/', async ({ request }) => {
		sentryEnvelopes.push(await request.text());
		return HttpResponse.json({});
	}),
	http.get('*/__mock/sentry-events', () => HttpResponse.json(sentryEnvelopes)),

	realtime.addEventListener('connection', () => {})
];
