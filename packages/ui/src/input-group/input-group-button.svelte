<script lang="ts" module>
	export type InputGroupButtonSize = 'xs' | 'sm' | 'icon-xs' | 'icon-sm';
</script>

<script lang="ts">
	import { Button } from '../button/index.ts';
	import type { ComponentProps } from 'svelte';

	let {
		ref = $bindable(null),
		class: className,
		children,
		type = 'button',
		variant = 'ghost',
		size = 'xs',
		...restProps
	}: Omit<ComponentProps<typeof Button>, 'href' | 'size'> & {
		size?: InputGroupButtonSize;
	} = $props();
</script>

<!-- The Button part already maps its sizes onto HeroUI's button CSS; the group adds no fill. -->
<Button bind:ref {type} data-size={size} {variant} {size} class={className} {...restProps}>
	{@render children?.()}
</Button>
