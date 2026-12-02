// Dev-only fake backend for the spike. It plays the backend contract: the token carries
// identity only, the workspace comes from the API path (ADR 0019), every change is pushed as a
// realtime event, and errors carry machine codes.
import { http, HttpResponse, ws } from 'msw';
import {
	getListCalendarEventsMockHandler,
	getListMembersMockHandler
} from '../lib/api/generated/spike/client.msw.ts';
import { buildAuthHandlers } from './auth.ts';
import { FAILING_MEMBER_QUERY, listMatchingMembers, MEMBERS_BY_WORKSPACE } from './members.ts';
import { buildChatHandlers } from './chat/chatHandlers.ts';
import { buildTaskHandlers } from './tasks/taskHandlers.ts';
import { buildSeed } from './tasks/taskSeed.ts';
import { createTaskStore, type TaskStore } from './tasks/taskStore.ts';

const USER_ID = 'user-1';
// 'offline' and 'halfway' only exist so e2e can reach a chat list that fails, or fails on its
// second page (chatHandlers.ts).
export const WORKSPACES = ['acme', 'globex', 'offline', 'halfway'] as const;
const MEMBER_WORKSPACES = new Set<string>(WORKSPACES);
/** Sentry envelopes the app sent, in order — read by e2e through /__mock/sentry-events. */
const sentryEnvelopes: string[] = [];

const KEY_PREFIX: Record<string, string> = { acme: 'ACME', globex: 'GLX' };
const taskStores = new Map<string, TaskStore>();

/** One store per workspace, created on first use so its members are known. */
function taskStoreOf(workspace: string): TaskStore {
	let store = taskStores.get(workspace);
	if (!store) {
		const people = MEMBERS_BY_WORKSPACE[workspace] ?? [];
		const seed = buildSeed(workspace, people);
		store = createTaskStore({
			prefix: KEY_PREFIX[workspace] ?? 'T',
			callerId: USER_ID,
			people,
			seed
		});
		taskStores.set(workspace, store);
	}
	return store;
}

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

// With VITE_API_PROXY set, the sign-in endpoints are served by a real identification service
// (vite.config.ts); faking them here would answer before the request ever reaches it.
const useRealAuth = Boolean(import.meta.env.VITE_API_PROXY);

export const handlers = [
	...(useRealAuth
		? []
		: [
				http.post('*/api/auth/refresh', () => HttpResponse.json({ accessToken: tokenFor() })),
				...buildAuthHandlers(tokenFor)
			]),

	...buildChatHandlers((request, workspace) => guardWorkspace(request, { workspace })),

	...buildTaskHandlers(
		taskStoreOf,
		(request, workspace) => guardWorkspace(request, { workspace }),
		pushTaskUpdated
	),

	http.get(
		'*/api/workspaces/:workspace/calendar/events',
		({ request, params }) => guardWorkspace(request, params) ?? undefined
	),
	// Calendar entries are open tasks with a due date, as the real server will derive them.
	getListCalendarEventsMockHandler(({ params }) =>
		taskStoreOf(workspaceOf(params) ?? '')
			.listTasks({ status: ['st_todo', 'st_doing'], sort: 'dueDate', limit: 100 })
			.items.filter((task) => task.dueDate)
			.map((task) => ({
				id: `ev-${task.id}`,
				taskId: task.id,
				date: task.dueDate ?? '',
				label: task.title
			}))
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
		const store = taskStoreOf(activeWorkspace);
		const [open] = store.listTasks({ status: ['st_todo'], limit: 1 }).items;
		if (open && store.updateTask(open.key, { statusId: 'st_done' }, open.version).ok) {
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
