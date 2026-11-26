// Fails when the JavaScript a first visit downloads grows past the budget. Measured on the
// built entry: index.html's preloaded/imported chunks, gzipped.
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { gzipSync } from 'node:zlib';

// Spike baseline 26/11/2026: ~52 KB gzip for the whole app. The budget leaves room for the
// shell, router and design system; raising it is a "standards:" commit with the reason.
const BUDGET_KB = 150;

const BUILD = 'build';
const html = readFileSync(join(BUILD, 'index.html'), 'utf8');
const referenced = new Set(
	[...html.matchAll(/["'](\/?_app\/immutable\/[^"']+\.js)["']/g)].map((m) =>
		m[1].replace(/^\//, '')
	)
);

// index.html of an SPA build preloads the entry and the root layout; follow static imports one
// level at a time so the whole first-load graph is counted.
const queue = [...referenced];
while (queue.length) {
	const file = queue.pop();
	const source = readFileSync(join(BUILD, file), 'utf8');
	for (const [, rel] of source.matchAll(/from\s*["'](\.\.?\/[^"']+\.js)["']/g)) {
		const resolved = new URL(rel, `file:///${file}`).pathname.slice(1);
		if (!referenced.has(resolved)) {
			referenced.add(resolved);
			queue.push(resolved);
		}
	}
}

// Dev-only code must never ship: the mock backend, MSW, faker.
const LEAK_MARKERS = ['__mock/', 'mockServiceWorker', '@faker-js', 'setupWorker'];
const allJs = readdirSync(join(BUILD, '_app/immutable'), { recursive: true })
	.map(String)
	.filter((f) => f.endsWith('.js'));
const leaks = allJs.filter((f) => {
	const source = readFileSync(join(BUILD, '_app/immutable', f), 'utf8');
	return LEAK_MARKERS.some((marker) => source.includes(marker));
});
if (leaks.length) {
	console.error(`Dev-only mock code is in the production build: ${leaks.join(', ')}`);
	console.error('Import src/mocks only through a dynamic import() behind import.meta.env.DEV.');
	process.exit(1);
}

const bytes = [...referenced].reduce(
	(sum, f) => sum + gzipSync(readFileSync(join(BUILD, f))).length,
	0
);
const kb = bytes / 1024;
const all = allJs.length;
console.log(
	`first-load JS: ${kb.toFixed(1)} KB gzip in ${referenced.size} of ${all} chunks (budget ${BUDGET_KB} KB)`
);
if (kb > BUDGET_KB) {
	console.error(
		'Over budget. Split with dynamic import(), or raise BUDGET_KB in a "standards:" commit.'
	);
	process.exit(1);
}
