<!-- The full-screen view of one integration. -->
<script lang="ts">
	import { CloudOff } from '@lucide/svelte';
	import type { IntegrationInfo } from './types';
	import { partsOf } from './registry';
	import EmptyState from '#lib/components/ui/EmptyState.svelte';
	import { setShown } from '#lib/shown.svelte.js';

	let { integration, shown = true }: { integration: IntegrationInfo; shown?: boolean } = $props();

	setShown(() => shown);

	const View = $derived(partsOf(integration.provider)?.View);
</script>

<div class="absolute inset-0 overflow-hidden">
	{#if View}
		<View {integration} />
	{:else}
		<div class="grid size-full place-items-center">
			<EmptyState icon={CloudOff} title="Unknown integration" description={integration.provider} />
		</div>
	{/if}
</div>
