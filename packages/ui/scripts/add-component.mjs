// npm run ui:add -- <name...>
// Adds shadcn-svelte components to this library, then rewrites the CLI's '#ui/...' imports to
// relative paths: the library resolves nothing through aliases, so it builds anywhere.
import { execFileSync } from 'node:child_process';
import { readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const SRC = join(ROOT, 'src');
const names = process.argv.slice(2);
if (names.length === 0) {
	console.error('usage: npm run ui:add -- <component> [...]');
	process.exit(1);
}

// No -o: with it the CLI rewrote parts we had already adapted (button, input, sheet, skeleton
// went back to shadcn's defaults on 30/11/2026). Existing parts are skipped instead.
execFileSync(
	'npx',
	['-y', 'shadcn-svelte@1.8.2', 'add', ...names, '-y', '--no-deps-install'],
	// shell on Windows: npx is npx.cmd there, which execFile cannot start without one.
	{ cwd: ROOT, stdio: 'inherit', shell: process.platform === 'win32' }
);

function* files(dir) {
	for (const entry of readdirSync(dir)) {
		const path = join(dir, entry);
		if (statSync(path).isDirectory()) yield* files(path);
		else if (/\.(svelte|ts)$/.test(entry)) yield path;
	}
}

let rewritten = 0;
for (const file of files(SRC)) {
	const source = readFileSync(file, 'utf8');
	const toRoot = relative(dirname(file), SRC) || '.';
	const next = source
		.replace(/(["'])#ui\/cn(?:\/index)?\.(?:js|ts)\1/g, `'${toRoot}/cn/index.ts'`)
		.replace(
			/(["'])#ui\/([a-z-]+)\/index\.(?:js|ts)\1/g,
			(_, _q, name) => `'${toRoot}/${name}/index.ts'`
		);
	if (next !== source) {
		writeFileSync(file, next);
		rewritten++;
	}
}
execFileSync('npx', ['prettier', '--log-level', 'warn', '--write', SRC], {
	cwd: join(ROOT, '..', '..'),
	stdio: 'inherit',
	shell: process.platform === 'win32'
});
console.log(`imports normalised in ${rewritten} file(s)`);
