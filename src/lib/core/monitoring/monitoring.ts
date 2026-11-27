// Error reporting (Sentry). Off unless VITE_SENTRY_DSN is set at build time, so dev, tests and
// e2e never send anything. Only failures worth a look are sent: an ApiError below 500 is the
// backend answering as designed (not found, signed out), not a bug.
//
// The SDK is not part of the first load: it is imported once the browser is idle after start-up
// (Sentry's documented lazy-loading pattern). Until then, reported errors and uncaught ones wait
// in a small queue and go through the same SDK and the same beforeSend once it is in.
import type * as SentrySdk from '@sentry/svelte';
import { version } from '$app/env';
import { ApiError } from '../../api/transport/http.ts';
import { onScopeChange } from '../session/scope.ts';
import { session, type SessionClaims } from '../session/session.svelte.ts';
import { EarlyErrorQueue, type EarlyError } from './earlyErrorQueue.ts';

const DSN: string | undefined = import.meta.env.VITE_SENTRY_DSN;
const ENVIRONMENT: string = import.meta.env.VITE_APP_ENV ?? 'local';
const FIRST_SERVER_ERROR_STATUS = 500;
/** Upper bound on waiting for an idle moment, so a busy page still gets reporting. */
const SDK_LOAD_IDLE_TIMEOUT_MS = 2000;

type Sentry = typeof SentrySdk;

let started = false;
let sdk: Sentry | null = null;
const earlyErrors = new EarlyErrorQueue();

/** True for failures that are part of normal operation and must not page anyone. */
export function isExpectedFailure(error: unknown): boolean {
	return error instanceof ApiError && error.status < FIRST_SERVER_ERROR_STATUS;
}

const onEarlyError = (event: ErrorEvent) => queueError({ error: event.error ?? event.message });
const onEarlyRejection = (event: PromiseRejectionEvent) => queueError({ error: event.reason });

function queueError(item: EarlyError): void {
	if (!isExpectedFailure(item.error)) earlyErrors.push(item);
}

export function initMonitoring(): void {
	if (!DSN || started) return;
	started = true;
	// Sentry's own global handlers arrive with the SDK; these stand in for them until then.
	window.addEventListener('error', onEarlyError);
	window.addEventListener('unhandledrejection', onEarlyRejection);
	whenIdle(() => void loadSdk(DSN));
}

function whenIdle(run: () => void): void {
	if ('requestIdleCallback' in window) {
		window.requestIdleCallback(run, { timeout: SDK_LOAD_IDLE_TIMEOUT_MS });
	} else {
		setTimeout(run, 0);
	}
}

async function loadSdk(dsn: string): Promise<void> {
	const Sentry = await import('@sentry/svelte');
	window.removeEventListener('error', onEarlyError);
	window.removeEventListener('unhandledrejection', onEarlyRejection);
	Sentry.init({
		dsn,
		environment: ENVIRONMENT,
		release: version,
		// Collect nothing by default: cookies and headers carry the session, request bodies carry
		// customer data, and query strings carry the realtime token. Who the user is comes only
		// from setUser below.
		dataCollection: {
			userInfo: false,
			cookies: false,
			httpHeaders: false,
			httpBodies: [],
			urlQueryParams: false
		},
		beforeSend: (event, hint) => (isExpectedFailure(hint.originalException) ? null : event)
	});
	// Identify by ids only — never email or name. The scope may have been set before the SDK
	// arrived, so apply the current one first; a workspace switch retags later events.
	identify(Sentry, session.claims);
	onScopeChange((claims) => identify(Sentry, claims));
	sdk = Sentry;
	earlyErrors.drain((item) => capture(Sentry, item));
}

function identify(Sentry: Sentry, claims: SessionClaims | null): void {
	Sentry.setUser(claims ? { id: claims.userId } : null);
	Sentry.setTag('workspace', claims?.workspaceId ?? null);
}

function capture(Sentry: Sentry, { error, context }: EarlyError): void {
	Sentry.captureException(error, context ? { extra: context } : undefined);
}

/** Reports a failure that was caught (and so would not reach Sentry on its own). */
export function reportError(error: unknown, context?: Record<string, unknown>): void {
	if (!started || isExpectedFailure(error)) return;
	if (sdk) capture(sdk, { error, context });
	else earlyErrors.push({ error, context });
}
