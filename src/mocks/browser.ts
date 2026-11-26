import { setupWorker } from 'msw/browser';
import { handlers } from './backend.ts';

export async function startMockBackend(): Promise<void> {
	await setupWorker(...handlers).start({ onUnhandledFrame: 'bypass', quiet: true });
}
