// The old and new apps share one URL space; nginx decides per request which one answers
// (deploy/nginx/eios-next-http.conf). A client-side navigation never reaches nginx, so a link
// to a path the new app does not serve must become a full page load.
import { NEXT_PREFIXES } from './nextPrefixes.ts';

/** Path that, opened in a browser, takes the user back to the old app for good. */
export const CLASSIC_UI_PATH = '/__ui/classic';

/** True when nginx would answer this path with the new app (for an opted-in user). */
export function isServedByNewApp(
	pathname: string,
	prefixes: readonly string[] = NEXT_PREFIXES
): boolean {
	return prefixes.some((prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`));
}
