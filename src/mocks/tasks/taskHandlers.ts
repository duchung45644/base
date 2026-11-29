// HTTP side of the fake Task API: reads params and headers, calls the store, maps its result.
// Registered in backend.ts once the task feature moves off the spike spec, which owns the same
// paths until then.
import { http, HttpResponse, type HttpResponseResolver } from 'msw';
import type {
	CreateTaskRequest,
	ListTasksParams,
	ListTasksSort,
	UpdateTaskRequest
} from '../../lib/api/generated/task/model/index.ts';
import type { StoreResult, TaskStore } from './taskStore.ts';

type Params = { workspace: string; key?: string };
/** Answers instead of the handler when the caller may not reach the workspace (401/404). */
export type WorkspaceGuard = (request: Request, workspace: string) => Response | null;

const BASE = '*/api/workspaces/:workspace/tasks';

function respond<T>(result: StoreResult<T>, okStatus = 200): Response {
	if (!result.ok) {
		return HttpResponse.json(
			{ error: result.error, message: `${result.error} (mock)` },
			{ status: result.status }
		);
	}
	if (result.value === null) return new HttpResponse(null, { status: 204 });
	const version = (result.value as { version?: string }).version;
	return HttpResponse.json(result.value, {
		status: okStatus,
		headers: version ? { ETag: version } : undefined
	});
}

function readListParams(url: URL): ListTasksParams {
	const get = (name: string) => url.searchParams.get(name) ?? undefined;
	const status = url.searchParams.getAll('status');
	const limit = get('limit');
	return {
		assignee: get('assignee'),
		status: status.length ? status : undefined,
		dueBefore: get('dueBefore'),
		q: get('q'),
		sort: get('sort') as ListTasksSort | undefined,
		cursor: get('cursor'),
		limit: limit ? Number(limit) : undefined
	};
}

/** Told of every successful write, so the fake backend can push it over realtime. */
export type TaskChangeListener = (workspace: string, taskId: string) => void;

export function buildTaskHandlers(
	storeOf: (workspace: string) => TaskStore,
	guard: WorkspaceGuard,
	onChange: TaskChangeListener
) {
	const notify = <T extends { id: string } | null>(workspace: string, result: StoreResult<T>) => {
		if (result.ok && result.value) onChange(workspace, result.value.id);
		return result;
	};
	const withStore =
		(
			handle: (
				store: TaskStore,
				info: Parameters<HttpResponseResolver<Params>>[0]
			) => Promise<Response> | Response
		): HttpResponseResolver<Params> =>
		(info) =>
			guard(info.request, info.params.workspace) ?? handle(storeOf(info.params.workspace), info);
	const missingHeader = (name: string) =>
		HttpResponse.json({ error: 'VALIDATION_FAILED', message: `${name} required` }, { status: 400 });

	return [
		http.get<Params>(
			BASE,
			withStore((store, { request }) =>
				HttpResponse.json(store.listTasks(readListParams(new URL(request.url))))
			)
		),
		http.post<Params>(
			BASE,
			withStore(async (store, { request, params }) => {
				const idempotencyKey = request.headers.get('Idempotency-Key');
				if (!idempotencyKey) return missingHeader('Idempotency-Key');
				const body = (await request.json()) as CreateTaskRequest;
				return respond(notify(params.workspace, store.createTask(body, idempotencyKey)), 201);
			})
		),
		http.get<Params>(
			`${BASE}/:key`,
			withStore((store, { params }) => respond(store.getTask(params.key ?? '')))
		),
		http.patch<Params>(
			`${BASE}/:key`,
			withStore(async (store, { request, params }) => {
				const ifMatch = request.headers.get('If-Match');
				if (!ifMatch) return missingHeader('If-Match');
				const changes = (await request.json()) as UpdateTaskRequest;
				return respond(
					notify(params.workspace, store.updateTask(params.key ?? '', changes, ifMatch))
				);
			})
		),
		http.delete<Params>(
			`${BASE}/:key`,
			withStore((store, { params }) => respond(store.deleteTask(params.key ?? '')))
		)
	];
}
