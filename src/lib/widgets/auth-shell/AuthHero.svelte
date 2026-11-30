<script lang="ts">
	import logo from '#lib/assets/auth/logo-wing.png';
	import { m } from '#lib/core/i18n/locale.ts';
</script>

<div class="hidden md:block">
	<img src={logo} alt="" class="size-16" />
	<h2 class="mt-4 text-5xl font-bold">EIOL</h2>
	<p class="text-muted">{m.auth_hero_tagline()}</p>
	<ul class="mt-8 space-y-1 text-lg">
		<li>{m.auth_hero_line_1()}</li>
		<li>{m.auth_hero_line_2()}</li>
		<li>{m.auth_hero_line_3()}</li>
	</ul>
</div>
