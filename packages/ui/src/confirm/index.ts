export { confirm, type ConfirmOptions } from './confirmQueue.svelte.ts';
export { default as ConfirmHost } from './ConfirmHost.svelte';
/** ConfirmHost, fetched on the first confirm() or when the browser is idle. Mount once at the root. */
export { default as LazyConfirmHost } from './LazyConfirmHost.svelte';
