<script lang="ts">
	import { NotificationItem } from '@eiol/ui/notification';
	import Example from '../../catalog/Example.svelte';

	let isUnread = $state(true);
</script>

<Example title="Inbox">
	<div class="grid w-full max-w-lg gap-4 text-sm">
		<NotificationItem
			title="Linh mentioned you in Review API migration"
			body="The payload now matches the contract agreed with the customer; please take another look before the release."
			time="10:42"
			{isUnread}
			href="/dev/ui"
			onmarkread={() => (isUnread = false)}
		>
			{#snippet avatar()}
				<span
					class="flex size-8 items-center justify-center rounded-full bg-accent text-xs text-accent-foreground"
					aria-hidden="true"
				>
					LH
				</span>
			{/snippet}
		</NotificationItem>
		<NotificationItem
			title="Sprint review notes are ready"
			body="The board has the decisions from Friday's session."
			time="Yesterday"
			isUnread={false}
			href="/dev/ui"
		/>
		<NotificationItem title="New comment on Export CSV" time="24 Nov" isUnread />
	</div>
</Example>
