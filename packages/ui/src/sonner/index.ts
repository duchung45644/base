export { default as Toaster } from './sonner.svelte';
/** The Toaster, fetched on the first toast or when the browser is idle. Mount once at the root. */
export { default as LazyToaster } from './LazyToaster.svelte';
// The app raises toasts through the design system, not by importing svelte-sonner itself.
export { toast } from './toast.svelte.ts';
/** A toast with "Undo", after a delete or a move (README, "Toast conventions"). */
export { notifyUndo, UNDO_DURATION_MS, type NotifyUndoOptions } from './notifyUndo.ts';
