<script lang="ts">
	import { m } from '#lib/core/i18n/locale.ts';
	import * as Card from '@eiol/ui/card';
</script>

<!-- Route stub: the screen is built in the sign-up step; the tab links need the route to exist. -->
<Card.Root class="w-full max-w-md">
	<Card.Header>
		<Card.Title>{m.auth_signup_title()}</Card.Title>
	</Card.Header>
</Card.Root>
