// deploy/next-prefixes.txt -> nginx map entries + the app's own copy of the list.
// Both sides must agree, or a user bounces between apps; generating both from one file is how
// they stay in step.
import { readFileSync, writeFileSync } from 'node:fs';

const SOURCE = process.argv[2] ?? 'deploy/next-prefixes.txt';
const NGINX_OUT = process.argv[3] ?? 'deploy/nginx/eios-next-prefixes.map';
const APP_OUT = 'src/lib/core/routing/nextPrefixes.ts';
const PREFIX = /^\/[A-Za-z0-9._~-]+(\/[A-Za-z0-9._~-]+)*$/;

const prefixes = readFileSync(SOURCE, 'utf8')
	.split('\n')
	.map((line) => line.trim())
	.filter((line) => line && !line.startsWith('#'));

for (const prefix of prefixes) {
	if (!PREFIX.test(prefix)) {
		console.error(`${SOURCE}: "${prefix}" is not a plain path prefix like /tasks`);
		process.exit(1);
	}
}

const escape = (s) => s.replace(/[.]/g, '\\.');
const header = `# GENERATED from ${SOURCE} by scripts/gen-next-routes.mjs — do not edit.\n`;
writeFileSync(
	NGINX_OUT,
	header + prefixes.map((p) => `"~^next\\|${escape(p)}(/|$)" /next/index.html;`).join('\n') + '\n'
);

if (process.argv[3] === undefined) {
	writeFileSync(
		APP_OUT,
		`// GENERATED from ${SOURCE} by scripts/gen-next-routes.mjs — do not edit.\n` +
			`export const NEXT_PREFIXES: readonly string[] = ${JSON.stringify(prefixes)};\n`
	);
}
console.log(`${prefixes.length} prefix(es) -> ${NGINX_OUT}`);
