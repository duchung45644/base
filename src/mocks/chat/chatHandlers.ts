// HTTP side of the fake Chat API. The guard answers 401/404 like the real workspace check.
import { http, HttpResponse } from 'msw';
import { buildConversations } from './chatSeed.ts';

type Guard = (request: Request, workspace: string) => Response | null;

export function buildChatHandlers(guard: Guard) {
	return [
		http.get('*/api/workspaces/:workspace/conversations', ({ request, params }) => {
			const denied = guard(request, String(params.workspace));
			if (denied) return denied;
			// Pinned first, then the newest activity — the order the contract promises.
			const items = buildConversations(Date.now()).sort(
				(a, b) => Number(b.isPinned) - Number(a.isPinned) || b.updatedAt.localeCompare(a.updatedAt)
			);
			return HttpResponse.json({ items });
		})
	];
}
