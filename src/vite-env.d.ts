/// <reference types="vite/client" />

interface ImportMetaEnv {
	/** Sentry project DSN; unset = error reporting off. Set per environment at build time. */
	readonly VITE_SENTRY_DSN?: string;
	/** staging | production — the Sentry environment tag. */
	readonly VITE_APP_ENV?: string;
}
