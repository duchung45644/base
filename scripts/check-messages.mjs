// Every locale file must have exactly the keys of the base locale (vi): a missing key shows the
// user a fallback, an extra key is dead text. Offline — no inlang CDN modules needed in CI.
import { readFileSync } from 'node:fs';

const BASE = 'vi';
const LOCALES = ['vi', 'en'];

const keysOf = (locale) =>
	new Set(
		Object.keys(JSON.parse(readFileSync(`messages/${locale}.json`, 'utf8'))).filter(
			(k) => k !== '$schema'
		)
	);

const base = keysOf(BASE);
let failed = false;
for (const locale of LOCALES.filter((l) => l !== BASE)) {
	const keys = keysOf(locale);
	const missing = [...base].filter((k) => !keys.has(k));
	const extra = [...keys].filter((k) => !base.has(k));
	if (missing.length) console.error(`messages/${locale}.json is missing: ${missing.join(', ')}`);
	if (extra.length)
		console.error(`messages/${locale}.json has keys not in ${BASE}: ${extra.join(', ')}`);
	failed ||= missing.length > 0 || extra.length > 0;
}
if (failed) process.exit(1);
console.log(`messages: ${LOCALES.join(', ')} have the same ${base.size} keys`);
