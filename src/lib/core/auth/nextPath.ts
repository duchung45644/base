// `?next=` on /login and /signup is attacker-controlled: an unchecked value is an open redirect
// (OWASP). A prefix test alone is not enough — the URL parser drops tab and newline, so
// "/\t/evil.com" becomes "//evil.com", and browsers read "\" as "/".
const PROBE_ORIGIN = 'https://eiol.invalid';
const UNSAFE_CHARACTERS = /[\u0000-\u001f\u007f\\]/;

/** The same-origin path to go to after sign-in, or `fallback` for anything else. */
export function parseNextPath(value: string | null | undefined, fallback = '/'): string {
	if (!value || UNSAFE_CHARACTERS.test(value)) return fallback;
	if (!value.startsWith('/') || value.startsWith('//')) return fallback;
	try {
		const url = new URL(value, PROBE_ORIGIN);
		if (url.origin !== PROBE_ORIGIN || url.pathname.startsWith('//')) return fallback;
		return `${url.pathname}${url.search}${url.hash}`;
	} catch {
		return fallback;
	}
}
