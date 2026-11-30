// Messages live per area, messages/<area>/<locale>.json (owner, 30/11/2026: split before they
// grow). Checked offline, so CI needs no inlang CDN modules:
// - every area folder is listed in project.inlang/settings.json, or Paraglide never reads it;
// - each key sits in the folder its prefix names (common_, app_ and shell_ share `common`);
// - a key is defined once across all files;
// - every locale has exactly the base locale's (vi) keys, area by area.
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';

const BASE = 'vi';
const LOCALES = ['vi', 'en'];
const DIR = 'messages';
/** Prefixes that live in a folder of another name. */
const AREA_OF_PREFIX = { app: 'common', shell: 'common' };

const settings = JSON.parse(readFileSync('project.inlang/settings.json', 'utf8'));
const listed = new Set(settings['plugin.inlang.messageFormat'].pathPattern);
const areas = readdirSync(DIR).filter((name) => statSync(`${DIR}/${name}`).isDirectory());

const problems = [];
const readKeys = (area, locale) => {
	const file = `${DIR}/${area}/${locale}.json`;
	if (!existsSync(file)) {
		problems.push(`${file} is missing`);
		return [];
	}
	return Object.keys(JSON.parse(readFileSync(file, 'utf8'))).filter((key) => key !== '$schema');
};

const seen = new Map();
let total = 0;
for (const area of areas) {
	if (!listed.has(`./${DIR}/${area}/{locale}.json`)) {
		problems.push(`${DIR}/${area} is not in project.inlang/settings.json pathPattern`);
	}
	const base = readKeys(area, BASE);
	total += base.length;
	for (const key of base) {
		const prefix = key.split('_')[0];
		const home = AREA_OF_PREFIX[prefix] ?? prefix;
		if (home !== area)
			problems.push(`${key} is in ${DIR}/${area}; its prefix belongs in ${DIR}/${home}`);
		if (seen.has(key)) problems.push(`${key} is defined in both ${seen.get(key)} and ${area}`);
		seen.set(key, area);
	}
	const baseSet = new Set(base);
	for (const locale of LOCALES.filter((l) => l !== BASE)) {
		const keys = new Set(readKeys(area, locale));
		const missing = base.filter((key) => !keys.has(key));
		const extra = [...keys].filter((key) => !baseSet.has(key));
		if (missing.length)
			problems.push(`${DIR}/${area}/${locale}.json is missing: ${missing.join(', ')}`);
		if (extra.length)
			problems.push(`${DIR}/${area}/${locale}.json has keys not in ${BASE}: ${extra.join(', ')}`);
	}
}

if (problems.length) {
	for (const problem of problems) console.error(problem);
	process.exit(1);
}
console.log(`messages: ${areas.length} areas, ${LOCALES.join(', ')} have the same ${total} keys`);
