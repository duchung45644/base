// The active locale as reactive state, so a language change re-renders every message in place
// (Linear, GitHub) instead of Paraglide's default full page reload. Paraglide still decides the
// first locale (localStorage → browser language → base) and still stores the choice.
import {
	getLocale as detectLocale,
	overwriteGetLocale,
	setLocale as storeLocale,
	type Locale
} from './paraglide/runtime.js';

const active = $state<{ current: Locale }>({ current: detectLocale() });

// Every m.*() call reads the locale through getLocale(): reading state here makes each message
// in a template depend on it, so it updates when the language changes.
overwriteGetLocale(() => active.current);

function applyDocumentLanguage(locale: Locale): void {
	if (typeof document !== 'undefined') document.documentElement.lang = locale;
}
applyDocumentLanguage(active.current);

/** Switches the language at once, without reloading, and remembers it for the next visit. */
export function setLocale(locale: Locale): void {
	if (locale === active.current) return;
	void storeLocale(locale, { reload: false });
	active.current = locale;
	applyDocumentLanguage(locale);
}
