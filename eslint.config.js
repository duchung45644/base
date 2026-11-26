// Architecture and code rules, enforced. Changing this file needs a commit whose subject starts
// with "standards:" (checked in CI) — a rule is changed in the open, never worked around.
import js from '@eslint/js';
import boundaries from 'eslint-plugin-boundaries';
import { importX } from 'eslint-plugin-import-x';
import { createTypeScriptImportResolver } from 'eslint-import-resolver-typescript';
import svelte from 'eslint-plugin-svelte';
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

/** Architecture: what each folder is. `feature`/`entity` capture the name so a policy can say "same one". */
const ELEMENTS = [
	{ type: 'route', pattern: 'src/routes/**', partialMatch: false },
	{ type: 'mocks', pattern: 'src/mocks/**', partialMatch: false },
	{ type: 'assets', pattern: 'src/lib/assets/**', partialMatch: false },
	{ type: 'generated', pattern: 'src/lib/api/generated/**', partialMatch: false },
	{ type: 'transport', pattern: 'src/lib/api/transport/**', partialMatch: false },
	{ type: 'core', pattern: 'src/lib/core/*', partialMatch: false, capture: ['module'] },
	{ type: 'ui', pattern: 'src/lib/ui/**', partialMatch: false },
	{ type: 'shared', pattern: 'src/lib/shared/**', partialMatch: false },
	{ type: 'widget', pattern: 'src/lib/widgets/*/**', partialMatch: false, capture: ['name'] },
	...['feature', 'entity'].flatMap((kind) => {
		const root = kind === 'feature' ? 'src/lib/features' : 'src/lib/entities';
		return [
			...['api', 'state', 'model', 'components'].map((part) => ({
				type: `${kind}-${part}`,
				pattern: `${root}/*/${part}/**`,
				partialMatch: false,
				capture: ['name']
			})),
			// Listed after the parts: whatever is left at the unit's root is its public index.ts.
			{ type: `${kind}-index`, pattern: `${root}/*`, partialMatch: false, capture: ['name'] }
		];
	})
];

const to = (...types) => ({ to: { element: { types } } });
/** Same feature (or entity) as the importing file. */
const sameUnit = (...types) => ({
	to: { element: { types, captured: { name: '{{ from.element.captured.name }}' } } }
});

const POLICIES = [
	// External packages are governed by no-restricted-imports below, not by layering.
	{ allow: { to: { module: { origin: ['external', 'core'] } } } },

	{
		from: { element: { type: 'route' } },
		allow: to('route', 'widget', 'feature-index', 'entity-index', 'core', 'ui', 'shared', 'assets')
	},
	{
		// The fake backend only through a dynamic import() behind import.meta.env.DEV, so the
		// bundler can drop it — a static import ships MSW and faker to production.
		from: { element: { type: 'route' } },
		allow: { to: { element: { type: 'mocks' } }, dependency: { nodeKind: 'dynamic-import' } }
	},
	{
		from: { element: { type: 'widget' } },
		allow: to('feature-index', 'entity-index', 'core', 'ui', 'shared')
	},
	{
		from: { element: { type: 'widget' } },
		allow: {
			to: { element: { type: 'widget', captured: { name: '{{ from.element.captured.name }}' } } }
		}
	},

	...['feature', 'entity'].flatMap((kind) => [
		{
			from: { element: { type: `${kind}-index` } },
			allow: sameUnit(`${kind}-api`, `${kind}-state`, `${kind}-model`, `${kind}-components`)
		},
		{
			from: { element: { type: `${kind}-components` } },
			allow: sameUnit(`${kind}-components`, `${kind}-state`, `${kind}-model`)
		},
		{
			from: { element: { type: `${kind}-components` } },
			allow: to('ui', 'shared', ...(kind === 'feature' ? ['entity-index'] : []))
		},
		{
			// Every visible word comes from messages/, so components may read core/i18n — and only
			// that part of core: auth, session and queries stay behind state/.
			from: { element: { type: `${kind}-components` } },
			allow: { to: { element: { type: 'core', captured: { module: 'i18n' } } } }
		},
		{
			from: { element: { type: `${kind}-state` } },
			allow: sameUnit(`${kind}-state`, `${kind}-api`, `${kind}-model`)
		},
		{
			from: { element: { type: `${kind}-state` } },
			allow: to('core', 'shared', ...(kind === 'feature' ? ['entity-index'] : []))
		},
		{ from: { element: { type: `${kind}-api` } }, allow: sameUnit(`${kind}-api`, `${kind}-model`) },
		{
			from: { element: { type: `${kind}-api` } },
			allow: to('generated', 'transport', 'core', 'shared')
		},
		{ from: { element: { type: `${kind}-model` } }, allow: sameUnit(`${kind}-model`) },
		{ from: { element: { type: `${kind}-model` } }, allow: to('shared', 'generated') }
	]),

	{ from: { element: { type: 'core' } }, allow: to('core', 'transport', 'shared') },
	{
		// core/errors needs the spec's error-code union to type its message table; types only.
		from: { element: { type: 'core' } },
		allow: { to: { element: { type: 'generated' } }, dependency: { kind: 'type' } }
	},
	{ from: { element: { type: 'transport' } }, allow: to('transport', 'shared') },
	{ from: { element: { type: 'generated' } }, allow: to('generated', 'transport') },
	{ from: { element: { type: 'ui' } }, allow: to('ui', 'shared') },
	{ from: { element: { type: 'shared' } }, allow: to('shared') },
	{ from: { element: { type: 'mocks' } }, allow: to('mocks', 'generated') }
];

/** Network and storage primitives: only the transport layer may touch them. */
const TRANSPORT_ONLY_GLOBALS = ['fetch', 'XMLHttpRequest', 'WebSocket', 'EventSource'].map(
	(name) => ({
		name,
		message: `${name} is used only in src/lib/api/transport. Call a generated client or a transport function.`
	})
);

const CODE_FILES = ['**/*.ts', '**/*.svelte', '**/*.svelte.ts', '**/*.js'];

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
		files: ['src/**/*.ts', 'src/**/*.svelte'],
		plugins: { boundaries, 'import-x': importX },
		settings: {
			'boundaries/elements': ELEMENTS,
			'boundaries/include': ['src/**/*'],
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
					selector: "MemberExpression[object.name='localStorage']",
					message: 'Tokens never go to localStorage; per-viewer UI prefs go through core/.'
				}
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
					selector: "MemberExpression[object.name='localStorage']",
					message: 'Tokens never go to localStorage; per-viewer UI prefs go through core/.'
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
		files: ['src/lib/ui/data-table/DataTable.svelte'],
		rules: { 'no-restricted-imports': 'off' }
	},
	{
		// DomainEvents starts empty and is filled by declaration merging in each feature.
		files: ['src/lib/core/events/bus.ts'],
		rules: { '@typescript-eslint/no-empty-object-type': 'off' }
	},
	{
		// Design-system parts (Button, DropdownMenu.Item…) render an href their caller passes in;
		// resolve() is the caller's job, where the route is known.
		files: ['src/lib/ui/**'],
		rules: { 'svelte/no-navigation-without-resolve': 'off' }
	},
	{
		// Wrappers of imperative libraries may meet loosely typed APIs; colours still come from tokens.
		files: ['src/lib/ui/vendor/**'],
		rules: { '@typescript-eslint/no-explicit-any': 'warn' }
	},
	{
		// Tests and the dev-only fake backend talk to the network and build fixtures freely.
		files: ['**/*.test.ts', 'tests/**', 'src/mocks/**'],
		rules: { 'no-restricted-globals': 'off', 'max-lines-per-function': 'off' }
	}
);
