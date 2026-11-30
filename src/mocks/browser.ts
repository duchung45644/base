import { setupWorker } from 'msw/browser';
import { handlers } from './backend.ts';

let started: Promise<unknown> | null = null;

/** Starts once per page load; both the (auth) and (app) layouts call it. */
export async function startMockBackend(): Promise<void> {
	started ??= setupWorker(...handlers).start({ onUnhandledFrame: 'bypass', quiet: true });
	await started;
}

/** Dev only: makes the fake backend change a task as if another user did. */
export function simulateRemoteChange(): void {
	void fetch('/__mock/remote-change', { method: 'POST' });
}
