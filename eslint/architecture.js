// Which folder is which layer, and who may import whom. Read with eslint.config.js; changing
// it needs a "standards:" commit like the config itself.

/** Architecture: what each folder is. `feature`/`entity` capture the name so a policy can say "same one". */
export const ELEMENTS = [
	{ type: 'route', pattern: 'src/routes/**', partialMatch: false },
	{ type: 'mocks', pattern: 'src/mocks/**', partialMatch: false },
	{ type: 'assets', pattern: 'src/lib/assets/**', partialMatch: false },
	{
		type: 'generated',
		pattern: 'src/lib/api/generated/*/**',
		partialMatch: false,
		capture: ['service']
	},
	{ type: 'transport', pattern: 'src/lib/api/transport/**', partialMatch: false },
	{ type: 'core', pattern: 'src/lib/core/*', partialMatch: false, capture: ['module'] },
	// The design system, a library of its own (@eiol/ui): it never imports the app.
	{ type: 'ui', pattern: 'packages/ui/src/**', partialMatch: false },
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

export const POLICIES = [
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
	{
		// Sign-in is the one part of core that is itself a client of the backend (openapi/auth.json):
		// it calls the generated auth client, and no other service's.
		from: { element: { type: 'core', captured: { module: 'auth' } } },
		allow: { to: { element: { type: 'generated', captured: { service: 'auth' } } } }
	},
	{ from: { element: { type: 'transport' } }, allow: to('transport', 'shared') },
	{ from: { element: { type: 'generated' } }, allow: to('generated', 'transport') },
	{ from: { element: { type: 'ui' } }, allow: to('ui') },
	{ from: { element: { type: 'shared' } }, allow: to('shared') },
	{ from: { element: { type: 'mocks' } }, allow: to('mocks', 'generated') }
];
