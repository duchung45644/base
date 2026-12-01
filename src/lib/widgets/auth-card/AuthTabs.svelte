<script lang="ts">
	import { resolve } from '$app/paths';
	import { m } from '#lib/core/i18n/locale.ts';

	interface Props {
		active: 'login' | 'signup';
		next: string;
	}

	let { active, next }: Props = $props();

	const query = $derived(next === '/' ? '' : new URLSearchParams({ next }).toString());
	const loginHref = $derived(query ? resolve(`/(auth)/login?${query}`) : resolve('/(auth)/login'));
	const signupHref = $derived(
		query ? resolve(`/(auth)/signup?${query}`) : resolve('/(auth)/signup')
	);
</script>

<nav class="flex border-b border-border">
	<a
		href={loginHref}
		aria-current={active === 'login' ? 'page' : undefined}
		class="flex-1 border-b-2 px-4 py-2 text-center text-sm {active === 'login'
			? 'border-foreground text-foreground'
			: 'border-border text-muted hover:text-foreground'}"
	>
		{m.auth_tab_login()}
	</a>
	<a
		href={signupHref}
		aria-current={active === 'signup' ? 'page' : undefined}
		class="flex-1 border-b-2 px-4 py-2 text-center text-sm {active === 'signup'
			? 'border-foreground text-foreground'
			: 'border-border text-muted hover:text-foreground'}"
	>
		{m.auth_tab_signup()}
	</a>
</nav>
