// Dev-only fake backend for the spike. It plays the backend contract: the token carries
// identity only, the workspace comes from the API path (ADR 0019), every change is pushed as a
// realtime event, and errors carry machine codes.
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
const MEMBER_WORKSPACES = new Set<string>(WORKSPACES);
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

let activeWorkspace: string = WORKSPACES[0];

function base64Url(value: object): string {
	return btoa(JSON.stringify(value)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function tokenFor(): string {
	return `${base64Url({ alg: 'none' })}.${base64Url({ sub: USER_ID })}.`;
}

function isAuthenticated(request: Request): boolean {
	const token = request.headers.get('Authorization')?.replace('Bearer ', '');
	const payload = token?.split('.')[1];
	if (!payload) return false;
	try {
		const claims = JSON.parse(atob(payload.replace(/-/g, '+').replace(/_/g, '/'))) as {
			sub?: unknown;
		};
		return typeof claims.sub === 'string';
	} catch {
		return false;
	}
}

function workspaceOf(
	params: Record<string, string | readonly string[] | undefined>
): string | null {
	const value = params.workspace;
	return typeof value === 'string' ? value : null;
}

const unauthenticated = () =>
	HttpResponse.json({ error: 'UNAUTHENTICATED', message: 'No token' }, { status: 401 });
const workspaceNotFound = () =>
	HttpResponse.json(
		{ error: 'WORKSPACE_NOT_FOUND', message: 'Workspace not found' },
		{ status: 404 }
	);

function guardWorkspace(
	request: Request,
	params: Record<string, string | readonly string[] | undefined>
) {
	if (!isAuthenticated(request)) return unauthenticated();
	const workspace = workspaceOf(params);
	if (!workspace || !MEMBER_WORKSPACES.has(workspace)) return workspaceNotFound();
	activeWorkspace = workspace;
	return null;
}

const realtime = ws.link(`${location.origin.replace(/^http/, 'ws')}/api/realtime`);

function pushTaskUpdated(workspaceId: string, id: string): void {
	realtime.broadcast(JSON.stringify({ type: 'task.updated', entity: 'task', id, workspaceId }));
}

export const handlers = [
	http.post('*/api/auth/refresh', () => HttpResponse.json({ accessToken: tokenFor() })),

	http.get(
		'*/api/workspaces/:workspace/tasks',
		({ request, params }) => guardWorkspace(request, params) ?? undefined
	),
	getListTasksMockHandler(({ params }) => tasksByWorkspace[workspaceOf(params) ?? ''] ?? []),

	http.patch('*/api/workspaces/:workspace/tasks/:taskId', ({ request, params }) => {
		const denied = guardWorkspace(request, params);
		if (denied) return denied;
		return params.taskId === LOCKED_TASK_ID
			? HttpResponse.json(
					{ error: 'TASK_NOT_FOUND', message: 'Locked in the mock' },
					{ status: 404 }
				)
			: params.taskId === BROKEN_TASK_ID
				? HttpResponse.json({ error: 'INTERNAL', message: 'Crashed in the mock' }, { status: 500 })
				: undefined;
	}),
	getUpdateTaskMockHandler(async ({ request, params }) => {
		const workspace = workspaceOf(params) ?? '';
		const changes = (await request.json()) as Partial<Task>;
		const list = tasksByWorkspace[workspace] ?? [];
		const index = list.findIndex((t) => t.id === params.taskId);
		list[index] = { ...list[index], ...changes };
		pushTaskUpdated(workspace, list[index].id);
		return list[index];
	}),

	http.get(
		'*/api/workspaces/:workspace/calendar/events',
		({ request, params }) => guardWorkspace(request, params) ?? undefined
	),
	getListCalendarEventsMockHandler(({ params }) =>
		(tasksByWorkspace[workspaceOf(params) ?? ''] ?? [])
			.filter((t) => !t.done)
			.map((t) => ({ id: `ev-${t.id}`, taskId: t.id, date: t.dueDate, label: t.title }))
	),

	http.get('*/api/workspaces/:workspace/members', ({ request, params }) => {
		const denied = guardWorkspace(request, params);
		if (denied) return denied;
		return new URL(request.url).searchParams.get('q') === FAILING_MEMBER_QUERY
			? HttpResponse.json({ error: 'INTERNAL', message: 'Search failed' }, { status: 500 })
			: undefined;
	}),
	getListMembersMockHandler(({ request, params }) => {
		const url = new URL(request.url);
		const limit = Number(url.searchParams.get('limit') ?? 20);
		return listMatchingMembers(
			workspaceOf(params) ?? '',
			USER_ID,
			url.searchParams.get('q') ?? '',
			limit
		);
	}),

	// Mock-only: someone else completes a task, so the change arrives through realtime alone.
	http.post('*/__mock/remote-change', () => {
		const open = tasksByWorkspace[activeWorkspace].find((t) => !t.done && t.id !== LOCKED_TASK_ID);
		if (open) {
			open.done = true;
			pushTaskUpdated(activeWorkspace, open.id);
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
