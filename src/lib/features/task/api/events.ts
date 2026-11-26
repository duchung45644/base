import { onDomainEvent } from '../../../core/events/bus.ts';
import { queryClient } from '../../../core/query/queryClient.ts';
import { taskKeys } from './keys.ts';

declare module '../../../core/events/bus.ts' {
	interface DomainEvents {
		/** A task changed — here or, via realtime, by someone else. */
		'task.updated': { id: string };
	}
}

export function registerTaskEvents(): () => void {
	return onDomainEvent('task.updated', () => {
		void queryClient.invalidateQueries({ queryKey: taskKeys.all() });
	});
}
