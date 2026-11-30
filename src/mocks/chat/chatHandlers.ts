// HTTP side of the fake Chat API. The guard answers 401/404 like the real workspace check.
import type { Conversation } from '../../lib/api/generated/chat/model/index.ts';
import { foldText } from '@eiol/ui/text';
import { http, HttpResponse } from 'msw';
import { buildConversations } from './chatSeed.ts';

type Guard = (request: Request, workspace: string) => Response | null;

const DEFAULT_LIMIT = 30;

/** Mock-only workspace whose list fails: the first request and the client's 3 retries. */
export const OFFLINE_CHAT_WORKSPACE = 'offline';
/** Mock-only workspace whose first page loads and whose second page fails the same way. */
export const HALFWAY_CHAT_WORKSPACE = 'halfway';
const FAILED_CALLS_BEFORE_RECOVERY = 4;
let offlineCalls = 0;
let halfwayCalls = 0;

// The cursor is opaque to the app; here it is the offset of the next item.
const encodeCursor = (offset: number) => btoa(String(offset));
const decodeCursor = (cursor: string | null) => {
	const offset = Number(cursor ? atob(cursor) : 0);
	return Number.isInteger(offset) && offset >= 0 ? offset : 0;
};

const unavailable = () =>
	HttpResponse.json({ error: 'INTERNAL', message: 'Chat is down' }, { status: 500 });

/** Folds case and accents so typing "binh" finds "Bình", as in the real search. */
export function matchesSearch(name: string, term: string): boolean {
	return foldText(name).includes(foldText(term));
}

/** An unknown filter keeps every row, so a stale client never sees an empty list. */
export function matchesFilter(conversation: Conversation, filter: string | null): boolean {
	switch (filter) {
		case 'unread':
			return conversation.unreadCount > 0;
		case 'starred':
			return conversation.isPinned;
		case 'people':
			return !conversation.isAi;
		case 'ai':
			return conversation.isAi;
		default:
			return true;
	}
}

export function buildChatHandlers(guard: Guard) {
	return [
		http.get('*/api/workspaces/:workspace/conversations', ({ request, params }) => {
			const denied = guard(request, String(params.workspace));
			if (denied) return denied;
			const workspace = String(params.workspace);
			const url = new URL(request.url);
			const offset = decodeCursor(url.searchParams.get('cursor'));

			if (workspace === OFFLINE_CHAT_WORKSPACE && offlineCalls++ < FAILED_CALLS_BEFORE_RECOVERY) {
				return unavailable();
			}
			if (
				workspace === HALFWAY_CHAT_WORKSPACE &&
				offset > 0 &&
				halfwayCalls++ < FAILED_CALLS_BEFORE_RECOVERY
			) {
				return unavailable();
			}
			// A workspace with no conversations yet (globex) shows the empty state.
			if (workspace === 'globex') return HttpResponse.json({ items: [] });

			// Pinned first, then the newest activity — the order the contract promises.
			const all = buildConversations(Date.now()).sort(
				(a, b) => Number(b.isPinned) - Number(a.isPinned) || b.updatedAt.localeCompare(a.updatedAt)
			);
			const term = url.searchParams.get('q')?.trim() ?? '';
			// A search follows activity alone: pinning must not lift a match above a newer one.
			const matches =
				term === ''
					? all
					: all
							.filter((conversation) => matchesSearch(conversation.name, term))
							.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
			const filter = url.searchParams.get('filter');
			const filtered = matches.filter((conversation) => matchesFilter(conversation, filter));
			const limit = Number(url.searchParams.get('limit') ?? DEFAULT_LIMIT);
			const items = filtered.slice(offset, offset + limit);
			const next = offset + limit;
			return HttpResponse.json({
				items,
				nextCursor: next < filtered.length ? encodeCursor(next) : undefined
			});
		})
	];
}
