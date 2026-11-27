// "Task deleted · Undo": the toast shown after a delete or a move instead of asking first, as
// Linear and Gmail do (README, "Toast conventions"). confirm() stays for what cannot be undone.
import { uiText } from '../text/uiText.svelte.ts';
import { toast } from './toast.svelte.ts';

/** Longer than a success toast (about 4 s): the user needs time to notice and reach "Undo". */
export const UNDO_DURATION_MS = 8000;

export interface NotifyUndoOptions {
	/** Puts things back. Called at most once, however often "Undo" is pressed. */
	onUndo: () => void | Promise<void>;
	durationMs?: number;
	description?: string;
}

/** Shows the toast and returns its id (toast.dismiss(id) takes it away early). */
export function notifyUndo(
	message: string,
	{ onUndo, durationMs = UNDO_DURATION_MS, description }: NotifyUndoOptions
): string | number {
	let isUndone = false;
	return toast(message, {
		description,
		duration: durationMs,
		action: {
			label: uiText.current.undo,
			onClick: () => {
				if (isUndone) return;
				isUndone = true;
				void onUndo();
			}
		}
	});
}
