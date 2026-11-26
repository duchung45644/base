// Error reporting (Sentry). Off unless VITE_SENTRY_DSN is set at build time, so dev, tests and
// e2e never send anything. Only failures worth a look are sent: an ApiError below 500 is the
// backend answering as designed (not found, signed out), not a bug.
import * as Sentry from '@sentry/svelte';
import { version } from '$app/env';
import { ApiError } from '../../api/transport/http.ts';
import { onScopeChange } from '../session/scope.ts';

const DSN: string | undefined = import.meta.env.VITE_SENTRY_DSN;
const ENVIRONMENT: string = import.meta.env.VITE_APP_ENV ?? 'local';
const FIRST_SERVER_ERROR_STATUS = 500;

let enabled = false;

/** True for failures that are part of normal operation and must not page anyone. */
export function isExpectedFailure(error: unknown): boolean {
	return error instanceof ApiError && error.status < FIRST_SERVER_ERROR_STATUS;
}

export function initMonitoring(): void {
	if (!DSN || enabled) return;
	enabled = true;
	Sentry.init({
		dsn: DSN,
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
	// Identify by ids only — never email or name. A workspace switch retags later events.
	onScopeChange((claims) => {
		Sentry.setUser(claims ? { id: claims.userId } : null);
		Sentry.setTag('workspace', claims?.workspaceId ?? null);
	});
}

/** Reports a failure that was caught (and so would not reach Sentry on its own). */
export function reportError(error: unknown, context?: Record<string, unknown>): void {
	if (!enabled || isExpectedFailure(error)) return;
	Sentry.captureException(error, context ? { extra: context } : undefined);
}
