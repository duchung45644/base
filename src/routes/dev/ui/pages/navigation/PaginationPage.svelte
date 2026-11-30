<script lang="ts">
	import { Pagination, PAGE_SIZE_OPTIONS, type PaginationState } from '@eiol/ui/pagination';
	import Example from '../../catalog/Example.svelte';

	let withSizes = $state<PaginationState>({ pageIndex: 0, pageSize: 25 });
	let fixedSize = $state<PaginationState>({ pageIndex: 4, pageSize: 20 });
</script>

<Example title="With a page size">
	<div class="w-full">
		<Pagination
			pagination={withSizes}
			total={1234}
			pageSizes={PAGE_SIZE_OPTIONS}
			onchange={(next) => (withSizes = next)}
		/>
	</div>
</Example>

<Example title="Fixed page size (notification history)">
	<div class="w-full">
		<Pagination pagination={fixedSize} total={180} onchange={(next) => (fixedSize = next)} />
	</div>
</Example>
