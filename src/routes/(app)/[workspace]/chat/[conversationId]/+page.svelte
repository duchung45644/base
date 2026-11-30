<script lang="ts">
	import { page } from '$app/state';
	import { ConversationScreen } from '#lib/features/chat/index.ts';
</script>

<!-- A new component per conversation keeps scroll position and queries clean on navigation. -->
{#key page.params.conversationId ?? ''}
	<ConversationScreen conversationId={page.params.conversationId ?? ''} />
{/key}
