<script lang="ts">
	import { m } from '#lib/core/i18n/locale.ts';
	import * as Card from '#lib/ui/card/index.ts';
</script>

<!-- Placeholder until the new backend's auth endpoints exist (contract item 6). -->
<main class="grid min-h-dvh place-items-center p-4">
	<Card.Root class="w-full max-w-sm">
		<Card.Header>
			<Card.Title>{m.auth_login_title()}</Card.Title>
			<Card.Description>{m.auth_login_pending()}</Card.Description>
		</Card.Header>
	</Card.Root>
</main>
