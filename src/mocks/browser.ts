import { setupWorker } from 'msw/browser';
import { handlers } from './backend.ts';

export async function startMockBackend(): Promise<void> {
	await setupWorker(...handlers).start({ onUnhandledFrame: 'bypass', quiet: true });
}

/** Dev only: makes the fake backend change a task as if another user did. */
export function simulateRemoteChange(): void {
	void fetch('/__mock/remote-change', { method: 'POST' });
}
