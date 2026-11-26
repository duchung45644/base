/** Local wall-clock time of an epoch-milliseconds timestamp; empty for 0 (never). */
export function formatTime(epochMs: number): string {
	return epochMs ? new Date(epochMs).toLocaleTimeString() : '';
}
