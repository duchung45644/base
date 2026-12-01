// HTTP side of the fake Chat API. The guard answers 401/404 like the real workspace check.
import type { Conversation, Message } from '../../lib/api/generated/chat/model/index.ts';
import { foldText } from '@eiol/ui/text';
import { http, HttpResponse } from 'msw';
import { buildConversations } from './chatSeed.ts';
import { buildMessages } from './messageSeed.ts';

type Guard = (request: Request, workspace: string) => Response | null;

const DEFAULT_LIMIT = 30;
// Per-caller marks and archive flag survive refetches, as they would on the server.
const overrides = new Map<
	string,
	{ isPinned?: boolean; isUnread?: boolean; isArchived?: boolean; isMuted?: boolean }
>();
// Conversations the caller removed from their own list.
const removed = new Set<string>();

/** Mock-only workspace whose list fails: the first request and the client's 3 retries. */
export const OFFLINE_CHAT_WORKSPACE = 'offline';
/** Mock-only workspace whose first page loads and whose second page fails the same way. */
export const HALFWAY_CHAT_WORKSPACE = 'halfway';
const FAILED_CALLS_BEFORE_RECOVERY = 4;
let offlineCalls = 0;
let halfwayCalls = 0;
// One conversation's messages fail exactly long enough for the client's retries, then recover.
let failedMessageCalls = 0;
// Sent texts must survive a message refetch: the real server would return them on the next page.
const sent = new Map<string, Message[]>();
// A #fail text is refused only once, so the caller's retry can prove recovery works.
const refusedTexts = new Set<string>();
let sentCounter = 0;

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

/** The list and the PATCH answer go through this, so the two can never disagree on a row. */
function withOverrides(workspace: string, conversation: Conversation): Conversation {
	const change = overrides.get(`${workspace}:${conversation.id}`);
	if (!change) return conversation;
	const unreadCount =
		change.isUnread === undefined
			? conversation.unreadCount
			: change.isUnread
				? Math.max(conversation.unreadCount, 1)
				: 0;
	return {
		...conversation,
		isPinned: change.isPinned ?? conversation.isPinned,
		isArchived: change.isArchived ?? conversation.isArchived,
		isMuted: change.isMuted ?? conversation.isMuted,
		unreadCount
	};
}

/**
 * Caller marks go on before the sort, so a row pinned here leads the list immediately instead of
 * waiting for another rebuild.
 */
function listConversationsFor(workspace: string): Conversation[] {
	return buildConversations(Date.now())
		.filter((conversation) => !removed.has(`${workspace}:${conversation.id}`))
		.map((conversation) => withOverrides(workspace, conversation))
		.sort(
			(a, b) => Number(b.isPinned) - Number(a.isPinned) || b.updatedAt.localeCompare(a.updatedAt)
		);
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

			const filter = url.searchParams.get('filter');
			// An archived row belongs only to the Archived tab; search cannot bring it back into another one.
			const all = listConversationsFor(workspace).filter((conversation) =>
				filter === 'archived' ? conversation.isArchived : !conversation.isArchived
			);
			const term = url.searchParams.get('q')?.trim() ?? '';
			// A search follows activity alone: pinning must not lift a match above a newer one.
			const matches =
				term === ''
					? all
					: all
							.filter((conversation) => matchesSearch(conversation.name, term))
							.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
			const filtered = matches.filter((conversation) => matchesFilter(conversation, filter));
			const limit = Number(url.searchParams.get('limit') ?? DEFAULT_LIMIT);
			const items = filtered.slice(offset, offset + limit);
			const next = offset + limit;
			return HttpResponse.json({
				items,
				nextCursor: next < filtered.length ? encodeCursor(next) : undefined
			});
		}),
		http.get('*/api/workspaces/:workspace/conversations/:conversationId', ({ request, params }) => {
			const denied = guard(request, String(params.workspace));
			if (denied) return denied;
			const conversation = listConversationsFor(String(params.workspace)).find(
				(item) => item.id === String(params.conversationId)
			);
			if (!conversation) {
				return HttpResponse.json(
					{ error: 'NOT_FOUND', message: 'No such conversation' },
					{ status: 404 }
				);
			}
			return HttpResponse.json(conversation);
		}),
		http.get(
			'*/api/workspaces/:workspace/conversations/:conversationId/messages',
			({ request, params }) => {
				const denied = guard(request, String(params.workspace));
				if (denied) return denied;
				const conversationId = String(params.conversationId);
				const exists = listConversationsFor(String(params.workspace)).some(
					(item) => item.id === conversationId
				);
				if (!exists) {
					return HttpResponse.json(
						{ error: 'NOT_FOUND', message: 'No such conversation' },
						{ status: 404 }
					);
				}
				if (conversationId === 'c-hr' && failedMessageCalls++ < FAILED_CALLS_BEFORE_RECOVERY) {
					return unavailable();
				}
				const url = new URL(request.url);
				const offset = decodeCursor(url.searchParams.get('cursor'));
				const limit = Number(url.searchParams.get('limit') ?? DEFAULT_LIMIT);
				const key = `${String(params.workspace)}:${conversationId}`;
				const messages = [...(sent.get(key) ?? []), ...buildMessages(conversationId, Date.now())];
				const items = messages.slice(offset, offset + limit);
				const next = offset + limit;
				return HttpResponse.json({
					items,
					nextCursor: next < messages.length ? encodeCursor(next) : undefined
				});
			}
		),
		http.post(
			'*/api/workspaces/:workspace/conversations/:conversationId/messages',
			async ({ request, params }) => {
				const denied = guard(request, String(params.workspace));
				if (denied) return denied;
				const workspace = String(params.workspace);
				const conversationId = String(params.conversationId);
				const exists = listConversationsFor(workspace).some((item) => item.id === conversationId);
				if (!exists) {
					return HttpResponse.json(
						{ error: 'NOT_FOUND', message: 'No such conversation' },
						{ status: 404 }
					);
				}
				const { text } = (await request.json()) as { text: string };
				if (text.includes('#fail') && !refusedTexts.has(text)) {
					refusedTexts.add(text);
					return unavailable();
				}
				const message: Message = {
					id: `m-sent-${++sentCounter}`,
					kind: 'text',
					text,
					sender: { id: 'user-1', displayName: 'Bạn' },
					sentAt: new Date().toISOString()
				};
				const key = `${workspace}:${conversationId}`;
				sent.set(key, [message, ...(sent.get(key) ?? [])]);
				return HttpResponse.json(message, { status: 201 });
			}
		),
		http.patch(
			'*/api/workspaces/:workspace/conversations/:conversationId',
			async ({ request, params }) => {
				const denied = guard(request, String(params.workspace));
				if (denied) return denied;
				const workspace = String(params.workspace);
				const conversationId = String(params.conversationId);
				const conversation = listConversationsFor(workspace).find(
					(item) => item.id === conversationId
				);
				if (!conversation) {
					return HttpResponse.json(
						{ error: 'NOT_FOUND', message: 'No such conversation' },
						{ status: 404 }
					);
				}
				const change = (await request.json()) as {
					isPinned?: boolean;
					isUnread?: boolean;
					isArchived?: boolean;
					isMuted?: boolean;
				};
				const key = `${workspace}:${conversationId}`;
				overrides.set(key, { ...overrides.get(key), ...change });
				return HttpResponse.json(withOverrides(workspace, conversation));
			}
		),
		http.delete(
			'*/api/workspaces/:workspace/conversations/:conversationId',
			({ request, params }) => {
				const denied = guard(request, String(params.workspace));
				if (denied) return denied;
				const workspace = String(params.workspace);
				const conversationId = String(params.conversationId);
				if (!listConversationsFor(workspace).some((item) => item.id === conversationId)) {
					return HttpResponse.json(
						{ error: 'NOT_FOUND', message: 'No such conversation' },
						{ status: 404 }
					);
				}
				removed.add(`${workspace}:${conversationId}`);
				return new HttpResponse(null, { status: 204 });
			}
		)
	];
}
