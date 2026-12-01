<script lang="ts">
	import { m } from '#lib/core/i18n/locale.ts';
	import { PUBLIC_SITE_PATHS } from '#lib/core/site/publicSite.ts';
</script>

<footer
	class="relative flex flex-wrap items-center justify-center gap-x-8 gap-y-2 border-t border-border px-4 py-4 text-sm text-muted md:px-10"
>
	<span>{m.auth_footer_copyright({ year: new Date().getFullYear() })}</span>
	<nav class="flex flex-wrap justify-center gap-4">
		<a href={PUBLIC_SITE_PATHS.privacy} rel="external" class="hover:text-foreground">
			{m.auth_footer_privacy()}
		</a>
		<a href={PUBLIC_SITE_PATHS.terms} rel="external" class="hover:text-foreground">
			{m.auth_footer_terms()}
		</a>
		<a href={PUBLIC_SITE_PATHS.cookies} rel="external" class="hover:text-foreground">
			{m.auth_footer_cookies()}
		</a>
		<a href={PUBLIC_SITE_PATHS.security} rel="external" class="hover:text-foreground">
			{m.auth_footer_security()}
		</a>
		<a href={PUBLIC_SITE_PATHS.status} rel="external" class="hover:text-foreground">
			{m.auth_footer_status()}
		</a>
	</nav>
</footer>
