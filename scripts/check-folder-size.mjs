// Fails when a source folder holds more than MAX_FILES files side by side (tests not counted).
// A big flat folder hides its structure: split it into sub-folders by what the files do
// (header/, filters/, editing/…), as CLAUDE.md "Folders" says. `--self-test` proves the check
// still bites, like the lint probes do.
import { mkdirSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { join, relative, sep } from 'node:path';

const MAX_FILES = 12;
const ROOTS = ['src', 'packages/ui/src'];
const SKIP = [
	'src/lib/api/generated', // orval output, one file per spec
	'src/lib/core/i18n/paraglide' // Paraglide output
];
// shadcn-svelte parts: one file per sub-part (dropdown-menu-item, -content…), written and updated
// by `npm run ui:add`. Re-arranging them would break every update, so they keep shadcn's layout.
const SHADCN_PARTS = new Set(
	[
		'alert-dialog',
		'calendar',
		'context-menu',
		'dialog',
		'dropdown-menu',
		'range-calendar',
		'select',
		'sidebar'
	].map((name) => `packages/ui/src/${name}`)
);

const isCounted = (name) => /\.(ts|js|svelte)$/.test(name) && !/\.test\.ts$/.test(name);

export function findCrowdedFolders(roots) {
	const crowded = [];
	const walk = (dir) => {
		// Forward slashes on every OS: SKIP, SHADCN_PARTS and the self-test are written that way.
		const rel = relative('.', dir).split(sep).join('/');
		if (SKIP.includes(rel)) return;
		const entries = readdirSync(dir);
		const files = entries.filter((name) => statSync(join(dir, name)).isFile() && isCounted(name));
		if (files.length > MAX_FILES && !SHADCN_PARTS.has(rel))
			crowded.push({ dir: rel, count: files.length });
		for (const name of entries) if (statSync(join(dir, name)).isDirectory()) walk(join(dir, name));
	};
	roots.forEach(walk);
	return crowded;
}

function selfTest() {
	const probe = 'src/lib/__folder-probe__';
	mkdirSync(probe, { recursive: true });
	try {
		for (let i = 0; i <= MAX_FILES; i++) writeFileSync(join(probe, `probe${i}.ts`), '');
		const caught = findCrowdedFolders(['src']).some((folder) => folder.dir === probe);
		if (!caught) throw new Error('the folder-size check no longer catches a crowded folder');
		console.log('ok   folder over the file limit');
	} finally {
		rmSync(probe, { recursive: true, force: true });
	}
}

if (process.argv.includes('--self-test')) selfTest();
const crowded = findCrowdedFolders(ROOTS);
for (const { dir, count } of crowded) {
	console.error(
		`${dir}: ${count} files side by side (max ${MAX_FILES}). Split it into sub-folders by what the files do.`
	);
}
if (crowded.length > 0) process.exit(1);
console.log(`folders: none over ${MAX_FILES} files`);
