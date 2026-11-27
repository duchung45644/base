// The only parts of the Sentry SDK the app uses, imported by name so the bundler drops the rest
// (replay, feedback, tracing…). monitoring.ts loads this module lazily; importing the package
// itself with import('@sentry/svelte') kept the whole SDK: 147 KB gzip instead of about 30.
export { captureException, init, setTag, setUser } from '@sentry/svelte';
