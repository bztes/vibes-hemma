<!-- The home screen tile of an integration: its own Tile, or just icon and name. -->
<script lang="ts">
	import HomeTile from '#lib/components/dash/HomeTile.svelte';
	import type { IntegrationInfo } from './types';
	import { partsOf } from './registry';

	let { integration }: { integration: IntegrationInfo } = $props();

	const Tile = $derived(partsOf(integration.provider)?.Tile);
</script>

{#if Tile}
	<Tile {integration} />
{:else}
	<HomeTile {integration} />
{/if}
