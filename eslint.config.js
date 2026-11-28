// Architecture and code rules, enforced. Changing this file needs a commit whose subject starts
// with "standards:" (checked in CI) — a rule is changed in the open, never worked around.
import js from '@eslint/js';
import boundaries from 'eslint-plugin-boundaries';
import { importX } from 'eslint-plugin-import-x';
import { createTypeScriptImportResolver } from 'eslint-import-resolver-typescript';
import svelte from 'eslint-plugin-svelte';
import { ELEMENTS, POLICIES } from './eslint/architecture.js';
import globals from 'globals';
import ts from 'typescript-eslint';

// CLAUDE.md section 7: hard limits. Targets (250 / 200) are guidance in review; these fail CI.
const MAX_LINES_COMPONENT = 400;
const MAX_LINES_MODULE = 300;
const MAX_LINES_FUNCTION = 100;
const MAX_LINES = { skipBlankLines: true, skipComments: true };

// A colour value anywhere outside tokens.css: hex, rgb(), hsl(), oklch(), or Tailwind's
// arbitrary-colour escape hatch (bg-[#fff], text-[rgb(...)]).
const RAW_COLOUR = String.raw`/#[0-9a-fA-F]{3,8}\b|\b(rgb|rgba|hsl|hsla|oklch|oklab)\(/`;

/** Network and storage primitives: only the transport layer may touch them. */
const TRANSPORT_ONLY_GLOBALS = ['fetch', 'XMLHttpRequest', 'WebSocket', 'EventSource'].map(
	(name) => ({
		name,
		message: `${name} is used only in src/lib/api/transport. Call a generated client or a transport function.`
	})
);

const CODE_FILES = ['**/*.ts', '**/*.svelte', '**/*.svelte.ts', '**/*.js'];

/** CLAUDE.md "Naming": camelCase values and functions, PascalCase types and components,
 *  UPPER_CASE module constants. Object and type properties are free: they mirror API payloads,
 *  CSS variables and library options. */
const NAMING = [
	'error',
	{ selector: 'default', format: ['camelCase'], leadingUnderscore: 'allow' },
	{ selector: 'variable', format: ['camelCase', 'UPPER_CASE', 'PascalCase'] },
	{ selector: 'function', format: ['camelCase', 'PascalCase'] },
	{ selector: 'parameter', format: ['camelCase'], leadingUnderscore: 'allow' },
	{ selector: 'typeLike', format: ['PascalCase'] },
	{ selector: 'enumMember', format: ['PascalCase'] },
	{
		selector: ['objectLiteralProperty', 'typeProperty', 'objectLiteralMethod', 'typeMethod'],
		format: null
	},
	{ selector: 'import', format: null },
	{
		selector: 'classProperty',
		modifiers: ['static', 'readonly'],
		format: ['camelCase', 'UPPER_CASE']
	}
];

/** Dates and numbers go through core/i18n/format.ts, which reads the active locale on every
 *  call: a formatter built elsewhere stays in the language it was built in. */
const LOCALE_FORMATTING = [
	{
		selector: "NewExpression[callee.object.name='Intl']",
		message: 'Format dates and numbers with formatDate/formatNumber from #lib/core/i18n/locale.ts.'
	},
	{
		selector: 'CallExpression[callee.property.name=/^toLocale(Date|Time)?String$/]',
		message: 'Format dates and numbers with formatDate/formatNumber from #lib/core/i18n/locale.ts.'
	}
];

export default ts.config(
	{
		ignores: [
			'build/',
			'.svelte-kit/',
			'node_modules/',
			'test-results/',
			'playwright-report/',
			'src/lib/api/generated/', // generated from openapi/; CI checks it matches the spec instead
			'src/lib/core/i18n/paraglide/' // compiled from messages/ by Paraglide; git-ignored
		]
	},
	{
		linterOptions: {
			// No eslint-disable comments: a rule is changed in this file, in the open, or followed.
			noInlineConfig: true,
			reportUnusedDisableDirectives: 'error'
		}
	},
	js.configs.recommended,
	...ts.configs.strict,
	...svelte.configs.recommended,
	{
		languageOptions: { globals: { ...globals.browser, ...globals.node } }
	},
	{
		files: ['**/*.svelte', '**/*.svelte.ts', '**/*.svelte.js'],
		languageOptions: {
			parserOptions: { projectService: true, extraFileExtensions: ['.svelte'], parser: ts.parser }
		}
	},

	// ── Architecture ────────────────────────────────────────────────────────────
	{
		files: [
			'src/**/*.ts',
			'src/**/*.svelte',
			'packages/*/src/**/*.ts',
			'packages/*/src/**/*.svelte'
		],
		plugins: { boundaries, 'import-x': importX },
		settings: {
			'boundaries/elements': ELEMENTS,
			'boundaries/include': ['src/**/*', 'packages/*/src/**/*'],
			// SvelteKit's shell files (app.*, hooks.*) and type declarations sit outside the layers.
			'boundaries/ignore': ['src/app.*', 'src/hooks.*', 'src/vite-env.d.ts'],
			'import-x/resolver-next': [createTypeScriptImportResolver({ alwaysTryTypes: true })],
			'boundaries/dependency-nodes': ['import', 'dynamic-import', 'export']
		},
		rules: {
			'boundaries/dependencies': ['error', { default: 'disallow', policies: POLICIES }],
			'boundaries/no-unknown-files': 'error',
			'import-x/no-cycle': 'error'
		}
	},

	// ── Code rules ──────────────────────────────────────────────────────────────
	{
		files: CODE_FILES,
		rules: {
			'@typescript-eslint/no-explicit-any': 'error',
			'@typescript-eslint/naming-convention': NAMING,
			'no-restricted-globals': ['error', ...TRANSPORT_ONLY_GLOBALS],
			'no-restricted-imports': [
				'error',
				{
					paths: [
						{
							name: 'svelte/store',
							message: 'Use runes ($state, $derived) — one state mechanism.'
						},
						{
							name: '@tanstack/svelte-query',
							importNames: [
								'createQuery',
								'createMutation',
								'createInfiniteQuery',
								'createQueries'
							],
							message: 'Queries and mutations are created only in features/*/api or entities/*/api.'
						},
						{ name: 'axios', message: 'All HTTP goes through src/lib/api/transport/http.ts.' }
					]
				}
			],
			'no-restricted-syntax': [
				'error',
				{
					selector: "Property[key.name='queryKey'] > ArrayExpression",
					message: 'Build query keys with scopedKey() in api/keys.ts.'
				},
				{
					selector: `Literal[value=${RAW_COLOUR}]`,
					message: 'Colours come from tokens.css (bg-accent, text-fg…), never a raw value.'
				},
				{
					selector: `TemplateElement[value.raw=${RAW_COLOUR}]`,
					message: 'Colours come from tokens.css, never a raw value.'
				},
				{
					selector: 'MemberExpression[object.name=/^(localStorage|sessionStorage)$/]',
					message:
						'Tokens never go to web storage (local or session); per-viewer UI prefs go through core/.'
				},
				...LOCALE_FORMATTING
			],
			'max-lines': ['error', { max: MAX_LINES_MODULE, ...MAX_LINES }],
			'max-lines-per-function': ['error', { max: MAX_LINES_FUNCTION, ...MAX_LINES }]
		}
	},
	{
		files: ['**/*.svelte'],
		rules: {
			'max-lines': ['error', { max: MAX_LINES_COMPONENT, ...MAX_LINES }],
			'no-restricted-syntax': [
				'error',
				{
					selector: 'SvelteStyleElement',
					message: 'No <style> blocks: style with Tailwind classes and tokens.'
				},
				{
					selector: `SvelteLiteral[value=${RAW_COLOUR}]`,
					message: 'Colours come from tokens.css, never a raw value.'
				},
				{
					selector: `Literal[value=${RAW_COLOUR}]`,
					message: 'Colours come from tokens.css, never a raw value.'
				},
				{
					selector: 'MemberExpression[object.name=/^(localStorage|sessionStorage)$/]',
					message:
						'Tokens never go to web storage (local or session); per-viewer UI prefs go through core/.'
				},
				...LOCALE_FORMATTING
			]
		}
	},

	{
		// The library may not reach into the app: no #lib, no SvelteKit modules.
		files: ['packages/ui/src/**'],
		rules: {
			'no-restricted-imports': [
				'error',
				{
					paths: [{ name: 'svelte/store', message: 'Use runes ($state, $derived).' }],
					patterns: [
						{
							// A regex, not a group: in gitignore-style groups a leading '#' is a comment.
							regex: '^(#lib|\\$app|\\$lib)(/|$)',
							message: '@eiol/ui is a library: it never imports the app or SvelteKit.'
						}
					]
				}
			]
		}
	},

	// ── Declared exceptions (each one named, with its reason) ──────────────────
	{
		// The transport is the one place that owns the network.
		files: ['src/lib/api/transport/**'],
		rules: { 'no-restricted-globals': 'off' }
	},
	{
		// Query factories live here by design.
		files: ['src/lib/features/*/api/**', 'src/lib/entities/*/api/**'],
		rules: {
			'no-restricted-imports': [
				'error',
				{
					paths: [
						{ name: 'svelte/store', message: 'Use runes.' },
						{ name: 'axios', message: 'Use transport/http.ts.' }
					]
				}
			]
		}
	},
	{
		// @tanstack/svelte-virtual hands back a Svelte store; DataTable reads it with get(), the
		// one place a store is allowed. Everything else stays on runes.
		files: ['packages/ui/src/data-table/DataTable.svelte'],
		rules: {
			'no-restricted-imports': [
				'error',
				{
					patterns: [
						{
							// A regex, not a group: in gitignore-style groups a leading '#' is a comment.
							regex: '^(#lib|\\$app|\\$lib)(/|$)',
							message: '@eiol/ui is a library: it never imports the app or SvelteKit.'
						}
					]
				}
			]
		}
	},
	{
		// The one place Intl formatters are built (each call reads the active locale).
		files: ['src/lib/core/i18n/format.ts'],
		rules: { 'no-restricted-syntax': 'off' }
	},
	{
		// DomainEvents starts empty and is filled by declaration merging in each feature.
		files: ['src/lib/core/events/bus.ts'],
		rules: { '@typescript-eslint/no-empty-object-type': 'off' }
	},
	{
		// Design-system parts (Button, DropdownMenu.Item…) render an href their caller passes in;
		// resolve() is the caller's job, where the route is known.
		files: ['packages/ui/src/**'],
		rules: { 'svelte/no-navigation-without-resolve': 'off' }
	},
	{
		// Wrappers of imperative libraries may meet loosely typed APIs; colours still come from tokens.
		files: ['packages/ui/src/vendor/**'],
		rules: { '@typescript-eslint/no-explicit-any': 'warn' }
	},
	{
		// Tests and the dev-only fake backend talk to the network and build fixtures freely.
		files: ['**/*.test.ts', 'tests/**', 'src/mocks/**'],
		rules: { 'no-restricted-globals': 'off', 'max-lines-per-function': 'off' }
	}
);
