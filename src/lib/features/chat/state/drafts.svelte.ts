import { SvelteMap } from 'svelte/reactivity';

/**
 * Text typed but not sent, per conversation, so the list can show "Draft" and the text. In memory
 * for now: it is lost on reload, and moves to the server with the other per-viewer preferences
 * (ADR 0020).
 */
class DraftStore {
	#drafts = new SvelteMap<string, string>();

	get(conversationId: string): string {
		return this.#drafts.get(conversationId) ?? '';
	}

	set(conversationId: string, text: string): void {
		if (text.trim() === '') this.#drafts.delete(conversationId);
		else this.#drafts.set(conversationId, text);
	}
}

export const drafts = new DraftStore();
