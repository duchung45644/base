// Proves the lint rules still bite. Each probe is a file that breaks one rule on purpose; it is
// written into src/, linted, and must produce the expected error. A config change that silently
// disables a rule fails CI here instead of going unnoticed.
import { ESLint } from 'eslint';
import { mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';

const LONG_BODY = Array.from({ length: 320 }, (_, i) => `export const line${i} = ${i};`).join('\n');

const PROBES = [
	{
		name: 'feature imports another feature',
		rule: 'boundaries/dependencies',
		file: 'src/lib/features/task/api/probe.ts',
		code: "import '../../calendar/api/keys.ts';\n"
	},
	{
		name: 'component reaches api/ past state/',
		rule: 'boundaries/dependencies',
		file: 'src/lib/features/task/components/Probe.svelte',
		code: '<script lang="ts">\n\timport \'../api/keys.ts\';\n</script>\n'
	},
	{
		name: 'core imports a feature',
		rule: 'boundaries/dependencies',
		file: 'src/lib/core/probe/probe.ts',
		code: "import '../../features/task/index.ts';\n"
	},
	{
		name: 'ui calls the API',
		rule: 'boundaries/dependencies',
		file: 'packages/ui/src/probe/probe.ts',
		code: "import '../../../../src/lib/api/transport/http.ts';\n"
	},
	{
		name: 'route reaches inside a feature',
		rule: 'boundaries/dependencies',
		file: 'src/routes/probe/+page.ts',
		code: "import '../../lib/features/task/api/keys.ts';\n"
	},
	{
		name: 'core imports a value from generated code',
		rule: 'boundaries/dependencies',
		file: 'src/lib/core/probe/probe.ts',
		code: "export { listTasks } from '../../api/generated/spike/client.ts';\n"
	},
	{
		name: "core/auth imports a value from another service's generated code",
		rule: 'boundaries/dependencies',
		file: 'src/lib/core/auth/probe.ts',
		code: "export { listTasks } from '../../api/generated/spike/client.ts';\n"
	},
	{
		name: 'component reaches core beyond i18n',
		rule: 'boundaries/dependencies',
		file: 'src/lib/features/task/components/Probe.svelte',
		code: '<script lang="ts">\n\timport \'../../../core/session/session.svelte.ts\';\n</script>\n'
	},
	{
		name: 'the ui library imports the app',
		rule: 'no-restricted-imports',
		file: 'packages/ui/src/probe/probe.ts',
		code: "import { m } from '#lib/core/i18n/locale.ts';\nexport const probe = m;\n"
	},
	{
		name: 'static import of the fake backend',
		rule: 'boundaries/dependencies',
		file: 'src/routes/probe/+page.ts',
		code: "import '../../mocks/browser.ts';\n"
	},
	{
		name: 'fetch outside transport',
		rule: 'no-restricted-globals',
		file: 'src/lib/features/task/api/probe.ts',
		code: "export const probe = () => fetch('/x');\n"
	},
	{
		name: 'WebSocket outside transport',
		rule: 'no-restricted-globals',
		file: 'src/lib/core/probe/probe.ts',
		code: "export const probe = () => new WebSocket('ws://x');\n"
	},
	{
		name: 'svelte/store',
		rule: 'no-restricted-imports',
		file: 'src/lib/features/task/state/probe.ts',
		code: "import { writable } from 'svelte/store';\nexport const probe = writable(0);\n"
	},
	{
		name: 'createQuery outside api/',
		rule: 'no-restricted-imports',
		file: 'src/lib/features/task/state/probe.ts',
		code: "import { createQuery } from '@tanstack/svelte-query';\nexport const probe = createQuery;\n"
	},
	{
		name: 'literal query key',
		rule: 'no-restricted-syntax',
		file: 'src/lib/features/task/api/probe.ts',
		code: "export const probe = { queryKey: ['task'] };\n"
	},
	{
		name: 'raw colour in class',
		rule: 'no-restricted-syntax',
		file: 'src/lib/features/task/components/Probe.svelte',
		code: '<div class="bg-[#ff0000]"></div>\n'
	},
	{
		name: 'raw colour in script',
		rule: 'no-restricted-syntax',
		file: 'src/lib/features/task/model/probe.ts',
		code: "export const probe = 'rgb(1, 2, 3)';\n"
	},
	{
		name: '<style> block',
		rule: 'no-restricted-syntax',
		file: 'src/lib/features/task/components/Probe.svelte',
		code: '<p>x</p>\n<style>\n\tp { margin: 0; }\n</style>\n'
	},
	{
		name: 'localStorage',
		rule: 'no-restricted-syntax',
		file: 'src/lib/core/probe/probe.ts',
		code: "export const probe = () => localStorage.getItem('access_token');\n"
	},
	{
		name: 'sessionStorage',
		rule: 'no-restricted-syntax',
		file: 'src/lib/core/probe/probe.ts',
		code: "export const probe = () => sessionStorage.getItem('access_token');\n"
	},
	{
		name: '{@html}',
		rule: 'svelte/no-at-html-tags',
		file: 'src/lib/features/task/components/Probe.svelte',
		code: '<script lang="ts">\n\tlet { note }: { note: string } = $props();\n</script>\n\n{@html note}\n'
	},
	{
		name: 'Intl formatter outside core/i18n',
		rule: 'no-restricted-syntax',
		file: 'src/lib/features/task/model/probe.ts',
		code: "export const probe = new Intl.DateTimeFormat('vi');\n"
	},
	{
		name: 'toLocaleDateString outside core/i18n',
		rule: 'no-restricted-syntax',
		file: 'src/lib/features/task/components/Probe.svelte',
		code: '<script lang="ts">\n\tconst text = new Date().toLocaleDateString();\n</script>\n\n{text}\n'
	},
	{
		name: 'snake_case function name',
		rule: '@typescript-eslint/naming-convention',
		file: 'src/lib/features/task/model/probe.ts',
		code: 'export function get_task_title(): string {\n\treturn "";\n}\n'
	},
	{
		name: 'any',
		rule: '@typescript-eslint/no-explicit-any',
		file: 'src/lib/features/task/model/probe.ts',
		code: 'export const probe = (x: any) => x;\n'
	},
	{
		name: 'file over the hard limit',
		rule: 'max-lines',
		file: 'src/lib/shared/probe.ts',
		code: LONG_BODY + '\n'
	},
	{
		name: 'eslint-disable comment',
		rule: null,
		file: 'src/lib/features/task/model/probe.ts',
		code: '// eslint-disable-next-line @typescript-eslint/no-explicit-any\nexport const probe = (x: any) => x;\n'
	}
];

const eslint = new ESLint();
let failed = 0;

for (const probe of PROBES) {
	mkdirSync(dirname(probe.file), { recursive: true });
	writeFileSync(probe.file, probe.code);
	try {
		const [result] = await eslint.lintFiles([probe.file]);
		const errors = result.messages.filter((m) => m.severity === 2);
		// rule null: the disable comment must be refused and the any must still be reported.
		const caught = probe.rule
			? errors.some((m) => m.ruleId === probe.rule)
			: errors.some((m) => m.ruleId === '@typescript-eslint/no-explicit-any');
		console.log(`${caught ? 'ok  ' : 'MISS'} ${probe.name}`);
		if (!caught) {
			failed++;
			console.log('     got:', errors.map((m) => m.ruleId ?? m.message).join(', ') || 'no errors');
		}
	} finally {
		rmSync(probe.file);
	}
}

for (const dir of ['src/lib/core/probe', 'packages/ui/src/probe', 'src/routes/probe'])
	rmSync(dir, { recursive: true, force: true });

if (failed) {
	console.error(`\n${failed} lint rule(s) no longer catch what they should.`);
	process.exit(1);
}
console.log(`\nAll ${PROBES.length} probes caught.`);
