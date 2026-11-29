// `?next=` on /login and /signup is attacker-controlled: an unchecked value is an open redirect
// (OWASP). A prefix test alone is not enough — the URL parser drops tab and newline, so
// "/\t/evil.com" becomes "//evil.com", and browsers read "\" as "/".
const PROBE_ORIGIN = 'https://eiol.invalid';
const DELETE_CHAR = 0x7f;

function hasUnsafeCharacter(value: string): boolean {
	return [...value].some((char) => {
		const code = char.charCodeAt(0);
		return code < 0x20 || code === DELETE_CHAR || char === '\\';
	});
}

/** The same-origin path to go to after sign-in, or `fallback` for anything else. */
export function parseNextPath(value: string | null | undefined, fallback = '/'): string {
	if (!value || hasUnsafeCharacter(value)) return fallback;
	if (!value.startsWith('/') || value.startsWith('//')) return fallback;
	try {
		const url = new URL(value, PROBE_ORIGIN);
		if (url.origin !== PROBE_ORIGIN || url.pathname.startsWith('//')) return fallback;
		return `${url.pathname}${url.search}${url.hash}`;
	} catch {
		return fallback;
	}
}
