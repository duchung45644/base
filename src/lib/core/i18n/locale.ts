// The one door to the locale for the rest of the app; the paraglide/ folder is generated.
export { m } from './paraglide/messages.js';
export { getLocale, locales, type Locale } from './paraglide/runtime.js';
export { setLocale } from './currentLocale.svelte.ts';
export { formatDate, formatDateTime, formatNumber, formatTime, getDatePattern } from './format.ts';
