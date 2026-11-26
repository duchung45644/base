// One Paraglide configuration, used by the Vite plugin (dev, build) and by `npm run i18n`
// (so type checking and lint see the generated messages before any build).
/** @type {import('@inlang/paraglide-js').CompilerOptions} */
export const paraglideOptions = {
	project: './project.inlang',
	outdir: './src/lib/core/i18n/paraglide',
	emitTsDeclarations: true,
	// Client-only (SPA): the user's choice, then the browser language, then Vietnamese.
	strategy: ['localStorage', 'preferredLanguage', 'baseLocale'],
	localStorageKey: 'locale'
};
