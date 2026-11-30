import { configureHttp, httpRequestWithCookie } from '../../api/transport/http.ts';
import {
	connectRealtime,
	disconnectRealtime,
	onRealtimeEvent
} from '../../api/transport/realtime.ts';
import { emitUntypedDomainEvent } from '../events/bus.ts';
import { queryClient } from '../query/queryClient.ts';
import { onScopeChange, setAccessToken } from '../session/scope.ts';
import { session } from '../session/session.svelte.ts';

// Backend contract endpoints. Auth belongs to core, not to a feature, so it uses the
// transport directly rather than a generated client.
const REFRESH_URL = '/api/auth/refresh';
const REALTIME_PATH = '/api/realtime';

interface TokenResponse {
	accessToken: string;
}

// One refresh at a time: parallel 401s share the same in-flight request.
let refreshing: Promise<string | null> | null = null;

export function refreshAccessToken(): Promise<string | null> {
	refreshing ??= httpRequestWithCookie<TokenResponse>(REFRESH_URL, { method: 'POST' })
		.then(({ accessToken }) => {
			setAccessToken(accessToken);
			return accessToken;
		})
		.catch(() => null)
		.finally(() => {
			refreshing = null;
		});
	return refreshing;
}

function realtimeUrl(token: string): string {
	const base = location.origin.replace(/^http/, 'ws');
	return `${base}${REALTIME_PATH}?token=${encodeURIComponent(token)}`;
}

let authFailHandler: () => void = () => {};
let wired = false;

/**
 * Wires transport to the session before the first query, and returns whether someone is signed
 * in. Safe to call from every layout: the wiring happens once; a later call only swaps what a
 * failed refresh does (the (auth) screens stay put, the (app) screens go to /login).
 */
export async function bootAuth(onAuthFail: () => void): Promise<boolean> {
	authFailHandler = onAuthFail;
	if (!wired) {
		wired = true;
		wireTransport();
	}
	if (session.accessToken) return true;
	return (await refreshAccessToken()) !== null;
}

function wireTransport(): void {
	configureHttp({
		getToken: () => session.accessToken,
		refresh: refreshAccessToken,
		onAuthFail: () => {
			setAccessToken(null);
			authFailHandler();
		}
	});

	onScopeChange((claims) => {
		// Old workspace data must not survive a switch, even in memory.
		queryClient.clear();
		if (claims && session.accessToken) connectRealtime(realtimeUrl(session.accessToken));
		else disconnectRealtime();
	});

	onRealtimeEvent((event) => {
		// A late event from the previous workspace is dropped, not applied to the new one.
		if (event.workspaceId !== session.workspace) return;
		emitUntypedDomainEvent(event.type, event);
	});
}
