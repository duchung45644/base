import type { ClientInit, HandleClientError } from '@sveltejs/kit/hooks';
import { initMonitoring, reportError } from '#lib/core/monitoring/monitoring.ts';

// Runs once, before the app mounts: the earliest point where errors can be reported.
export const init: ClientInit = () => {
	initMonitoring();
};

// Errors SvelteKit catches itself (in load functions, during navigation) never reach the
// global handlers Sentry installs. Only 'unknown' ones are bugs: 'app' errors are thrown on
// purpose with error(), 'framework' ones are SvelteKit's own answers such as a 404.
export const handleError: HandleClientError = ({ kind, error, event }) => {
	if (kind === 'unknown') reportError(error, { route: event.route.id });
};
