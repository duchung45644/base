// The one realtime connection. It only delivers parsed events; what they mean is decided in
// core/events and the features, never here.

/** Backend contract: every realtime event carries this shape. */
export interface RealtimeEvent {
	type: string;
	entity: string;
	id: string;
	workspaceId: string;
}

type Listener = (event: RealtimeEvent) => void;

const RECONNECT_DELAY_MS = 2000;

let socket: WebSocket | null = null;
let wantedUrl: string | null = null;
let reconnectTimer: ReturnType<typeof setTimeout> | undefined;
const listeners = new Set<Listener>();

function isRealtimeEvent(value: unknown): value is RealtimeEvent {
	if (typeof value !== 'object' || value === null) return false;
	const v = value as Record<string, unknown>;
	return ['type', 'entity', 'id', 'workspaceId'].every((k) => typeof v[k] === 'string');
}

function open(url: string): void {
	socket = new WebSocket(url);
	socket.addEventListener('message', (message) => {
		let parsed: unknown;
		try {
			parsed = JSON.parse(String(message.data));
		} catch {
			return;
		}
		if (isRealtimeEvent(parsed)) listeners.forEach((listener) => listener(parsed));
	});
	socket.addEventListener('close', () => {
		if (wantedUrl === url) reconnectTimer = setTimeout(() => open(url), RECONNECT_DELAY_MS);
	});
}

/** (Re)connects; the url carries whatever the backend needs to scope the stream. */
export function connectRealtime(url: string): void {
	disconnectRealtime();
	wantedUrl = url;
	open(url);
}

export function disconnectRealtime(): void {
	wantedUrl = null;
	clearTimeout(reconnectTimer);
	socket?.close();
	socket = null;
}

export function onRealtimeEvent(listener: Listener): () => void {
	listeners.add(listener);
	return () => listeners.delete(listener);
}
