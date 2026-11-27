// Errors raised before the Sentry SDK has loaded. The SDK is fetched after the first paint (it
// is about a fifth of the first-load JavaScript), so anything that fails during start-up waits
// here and is sent once it arrives. Bounded: a loop that throws on every frame must not grow
// memory while the SDK is still on its way; the first errors are kept because they are usually
// the cause and the later ones its echo.

export interface EarlyError {
	error: unknown;
	context?: Record<string, unknown>;
}

export const EARLY_ERROR_LIMIT = 20;

export class EarlyErrorQueue {
	private readonly items: EarlyError[] = [];

	constructor(private readonly limit: number = EARLY_ERROR_LIMIT) {}

	/** Keeps the error unless the queue is full; returns whether it was kept. */
	push(item: EarlyError): boolean {
		if (this.items.length >= this.limit) return false;
		this.items.push(item);
		return true;
	}

	/** Hands every queued error to `send`, oldest first, and empties the queue. */
	drain(send: (item: EarlyError) => void): void {
		this.items.splice(0).forEach(send);
	}

	get size(): number {
		return this.items.length;
	}
}
