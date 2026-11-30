<script lang="ts">
	import { resolve } from '$app/paths';
	import logo from '#lib/assets/auth/logo-wing.png';
	import { m } from '#lib/core/i18n/locale.ts';
	import { PUBLIC_SITE_PATHS } from '#lib/core/site/publicSite.ts';
	import { LocaleSelect } from '#lib/widgets/locale-select/index.ts';
	import { Button } from '@eiol/ui/button';
</script>

<header class="relative flex items-center justify-between gap-4 px-4 py-4 md:px-10">
	<!-- The root page lives in (app), so its typed route id is /(app) rather than /. -->
	<a href={resolve('/(app)')} class="flex items-center gap-2 font-bold tracking-wide">
		<img src={logo} alt="" class="size-9" />
		<span>EIOL</span>
	</a>
	<div class="hidden gap-8 text-sm md:flex">
		<a href={PUBLIC_SITE_PATHS.product} rel="external" class="text-muted hover:text-foreground">
			{m.auth_nav_product()}
		</a>
		<a href={PUBLIC_SITE_PATHS.resources} rel="external" class="text-muted hover:text-foreground">
			{m.auth_nav_resources()}
		</a>
		<a href={PUBLIC_SITE_PATHS.pricing} rel="external" class="text-muted hover:text-foreground">
			{m.auth_nav_pricing()}
		</a>
		<a href={PUBLIC_SITE_PATHS.about} rel="external" class="text-muted hover:text-foreground">
			{m.auth_nav_about()}
		</a>
	</div>
	<div class="flex items-center gap-4 text-sm">
		<a
			href={PUBLIC_SITE_PATHS.contact}
			rel="external"
			class="hidden text-muted hover:text-foreground md:inline"
		>
			{m.auth_nav_contact()}
		</a>
		<LocaleSelect class="w-32" />
		<Button variant="outline" size="sm" href={resolve('/(auth)/login')}>
			{m.auth_login_submit()}
		</Button>
	</div>
</header>
