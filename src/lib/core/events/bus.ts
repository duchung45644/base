// Domain event bus: how one feature tells others "this changed" without importing them.
// Features declare their events by augmenting DomainEvents in their own api/events.ts:
//
//   declare module '#lib/core/events/bus.ts' {
//     interface DomainEvents { 'task.updated': { id: string } }
//   }

export interface DomainEvents {}

type Handler<K extends keyof DomainEvents> = (payload: DomainEvents[K]) => void;

const handlers = new Map<keyof DomainEvents, Set<Handler<never>>>();

export function onDomainEvent<K extends keyof DomainEvents>(
	type: K,
	handler: Handler<K>
): () => void {
	const set = handlers.get(type) ?? new Set();
	set.add(handler as Handler<never>);
	handlers.set(type, set);
	return () => set.delete(handler as Handler<never>);
}

export function emitDomainEvent<K extends keyof DomainEvents>(
	type: K,
	payload: DomainEvents[K]
): void {
	handlers.get(type)?.forEach((handler) => (handler as Handler<K>)(payload));
}

/** For events arriving from the realtime stream, whose type is only known at runtime. */
export function emitUntypedDomainEvent(type: string, payload: unknown): void {
	handlers
		.get(type as keyof DomainEvents)
		?.forEach((handler) => (handler as (p: unknown) => void)(payload));
}
