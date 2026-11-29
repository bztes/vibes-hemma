<!-- The full-screen view of one integration. -->
<script lang="ts">
	import { CloudOff } from '@lucide/svelte';
	import type { IntegrationInfo } from './types';
	import { partsOf } from './registry';
	import EmptyState from '#lib/components/ui/EmptyState.svelte';

	let { integration }: { integration: IntegrationInfo } = $props();

	const View = $derived(partsOf(integration.type)?.View);
</script>

<div class="absolute inset-0 overflow-hidden">
	{#if View}
		<View {integration} />
	{:else}
		<div class="grid size-full place-items-center">
			<EmptyState icon={CloudOff} title="Unknown integration" description={integration.type} />
		</div>
	{/if}
</div>
