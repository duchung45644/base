#!/usr/bin/env node
// Adds a tweakcn theme as packages/ui/src/themes/<name>.css, then checks it against the
// contrast rules every theme must meet (packages/ui/src/theme/themeContrast.ts).
//
//   npm run theme:add -- <tweakcn name | registry URL | local .json> [--as <name>] [--fix] [--force]
//
// --fix moves the lightness of failing tokens (hue and chroma kept) until every rule passes,
// and lists what it changed in the file's header. Without it, failures are listed and the
// script exits 1, leaving the file for you to adjust (the unit test fails until then).
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import {
	fixContrast,
	listContrastFailures,
	readThemeCases
} from '../packages/ui/src/theme/themeContrast.ts';

const ROOT = new URL('../', import.meta.url);
const TOKENS = new URL('packages/ui/src/tokens.css', ROOT);
const THEMES = new URL('packages/ui/src/themes/', ROOT);
const REGISTRY = 'https://tweakcn.com/r/themes/';
// tweakcn derives these from the ones we keep (shadow parts, tracking steps) or the app does
// not use them (spacing is Tailwind's, destructive-foreground has no part).
const SKIPPED =
	/^(shadow-(color|opacity|blur|spread|offset-x|offset-y)|letter-spacing|spacing|destructive-foreground|tracking-(tighter|tight|wide|wider|widest))$/;

function parseArgs(argv) {
	const args = { source: undefined, name: undefined, fix: false, force: false };
	for (let i = 0; i < argv.length; i++) {
		const arg = argv[i];
		if (arg === '--fix') args.fix = true;
		else if (arg === '--force') args.force = true;
		else if (arg === '--as') args.name = argv[++i];
		else args.source = arg;
	}
	if (!args.source) {
		console.error(
			'Usage: npm run theme:add -- <name|url|file.json> [--as <name>] [--fix] [--force]'
		);
		process.exit(2);
	}
	return args;
}

async function loadTheme(source) {
	if (source.endsWith('.json') && existsSync(source))
		return JSON.parse(readFileSync(source, 'utf8'));
	const url = /^https?:\/\//.test(source) ? source : `${REGISTRY}${source}.json`;
	const response = await fetch(url);
	if (!response.ok) throw new Error(`${url}: HTTP ${response.status}`);
	return response.json();
}

function buildBlock(selector, vars) {
	const lines = Object.entries(vars)
		.filter(([key]) => !SKIPPED.test(key))
		.map(([key, value]) => `\t--${key}: ${value};`);
	return `${selector} {\n${lines.join('\n')}\n}\n`;
}

function buildCss(name, item, source, changes) {
	const selector = `[data-ui-theme='${name}']`;
	const theme = item.cssVars?.theme ?? {};
	const light = { ...theme, ...item.cssVars.light, ...changes.light };
	const dark = { ...item.cssVars.dark, ...changes.dark };
	const fixed = [...Object.keys(changes.light), ...Object.keys(changes.dark)];
	const note = fixed.length
		? `\n * Adjusted for WCAG AA by --fix (lightness only): ${[...new Set(fixed)].join(', ')}.`
		: '';
	return `/*
 * Theme "${name}": tweakcn's ${item.name ?? source}, added by scripts/theme-add.mjs.${note}
 * Format: a tweakcn export; paste a new export here and rename the selectors.
 */
${buildBlock(selector, light)}
${buildBlock(`.dark ${selector},\n${selector}.dark`, dark)}`;
}

const formatOklch = ([l, c, h]) => `oklch(${l} ${c} ${h})`;

async function main() {
	const args = parseArgs(process.argv.slice(2));
	const item = await loadTheme(args.source);
	if (!item.cssVars?.light || !item.cssVars?.dark)
		throw new Error('Not a tweakcn theme: no cssVars');
	const name = args.name ?? item.name ?? args.source;
	if (!/^[a-z0-9-]+$/.test(name)) throw new Error(`Theme name "${name}": use kebab-case (--as)`);
	const file = new URL(`${name}.css`, THEMES);
	if (existsSync(file) && !args.force) throw new Error(`${name}.css exists; --force replaces it`);

	const tokensCss = readFileSync(TOKENS, 'utf8');
	const changes = { light: {}, dark: {} };
	let css = buildCss(name, item, args.source, changes);
	const cases = readThemeCases(tokensCss, css, name);
	const failures = cases.flatMap((theme) =>
		listContrastFailures(theme).map((failure) => ({ mode: theme.name, ...failure }))
	);

	if (failures.length && args.fix) {
		cases.forEach((theme, index) => {
			const mode = index === 0 ? 'light' : 'dark';
			for (const [token, value] of fixContrast(theme)) changes[mode][token] = formatOklch(value);
		});
		css = buildCss(name, item, args.source, changes);
	}
	writeFileSync(file, css);
	execFileSync('npx', ['prettier', '--write', fileURLToPath(file)], { stdio: 'ignore' });
	console.log(`wrote packages/ui/src/themes/${name}.css`);

	if (failures.length && !args.fix) {
		console.log(`\n${failures.length} pair(s) under WCAG AA:`);
		for (const f of failures) {
			console.log(
				`  ${f.mode}: ${f.fore} on ${f.back} (${f.rule}) ${f.ratio.toFixed(2)} < ${f.need}`
			);
		}
		console.log('\nRun again with --fix --force to adjust them, or edit the file by hand.');
		process.exit(1);
	}
	for (const mode of ['light', 'dark']) {
		for (const [token, value] of Object.entries(changes[mode])) {
			console.log(`  fixed ${mode} --${token}: ${value}`);
		}
	}
	console.log('All contrast rules pass. It shows in the /dev/ui theme picker.');
}

main().catch((error) => {
	console.error(`theme:add: ${error.message}`);
	process.exit(1);
});
