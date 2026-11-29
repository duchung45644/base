<script lang="ts">
	import * as Sidebar from '@eiol/ui/sidebar';
	import Example from '../../catalog/Example.svelte';
</script>

<Example title="App sidebar">
	<div class="h-96 w-full overflow-hidden rounded-md border border-border">
		<Sidebar.Provider class="h-full min-h-0">
			<Sidebar.Root collapsible="none" class="h-full">
				<Sidebar.Header>Acme</Sidebar.Header>
				<Sidebar.Content>
					<Sidebar.Group>
						<Sidebar.GroupLabel>Workspace</Sidebar.GroupLabel>
						<Sidebar.Menu>
							{#each ['Home', 'Inbox', 'Tasks', 'Calendar'] as item (item)}
								<Sidebar.MenuItem>
									<Sidebar.MenuButton isActive={item === 'Tasks'}>{item}</Sidebar.MenuButton>
								</Sidebar.MenuItem>
							{/each}
						</Sidebar.Menu>
					</Sidebar.Group>
				</Sidebar.Content>
			</Sidebar.Root>
			<main class="p-4 text-sm text-muted">Page content</main>
		</Sidebar.Provider>
	</div>
</Example>

<Example title="Pinned section">
	<div class="h-48 w-full overflow-hidden rounded-md border border-border">
		<Sidebar.Provider class="h-full min-h-0">
			<Sidebar.Root collapsible="none" variant="floating" class="h-full">
				<Sidebar.Header>Tasks</Sidebar.Header>
				<Sidebar.Content>
					<Sidebar.Group>
						<Sidebar.GroupLabel>Pinned</Sidebar.GroupLabel>
						<Sidebar.Menu>
							<Sidebar.MenuItem>
								<Sidebar.MenuButton isActive>Today</Sidebar.MenuButton>
							</Sidebar.MenuItem>
						</Sidebar.Menu>
					</Sidebar.Group>
				</Sidebar.Content>
				<Sidebar.Footer>Signed in as Ada</Sidebar.Footer>
			</Sidebar.Root>
		</Sidebar.Provider>
	</div>
</Example>
