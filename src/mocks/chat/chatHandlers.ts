// HTTP side of the fake Chat API. The guard answers 401/404 like the real workspace check.
import { http, HttpResponse } from 'msw';
import { buildConversations } from './chatSeed.ts';

type Guard = (request: Request, workspace: string) => Response | null;

/** Mock-only workspace whose list fails: the first request and the client's 3 retries. */
export const OFFLINE_CHAT_WORKSPACE = 'offline';
const FAILED_CALLS_BEFORE_RECOVERY = 4;
let offlineCalls = 0;

export function buildChatHandlers(guard: Guard) {
	return [
		http.get('*/api/workspaces/:workspace/conversations', ({ request, params }) => {
			const denied = guard(request, String(params.workspace));
			if (denied) return denied;
			const workspace = String(params.workspace);
			if (workspace === OFFLINE_CHAT_WORKSPACE && offlineCalls++ < FAILED_CALLS_BEFORE_RECOVERY) {
				return HttpResponse.json({ error: 'INTERNAL', message: 'Chat is down' }, { status: 500 });
			}
			// A workspace with no conversations yet (globex) shows the empty state.
			if (workspace === 'globex') return HttpResponse.json({ items: [] });
			// Pinned first, then the newest activity — the order the contract promises.
			const items = buildConversations(Date.now()).sort(
				(a, b) => Number(b.isPinned) - Number(a.isPinned) || b.updatedAt.localeCompare(a.updatedAt)
			);
			return HttpResponse.json({ items });
		})
	];
}
