<!-- Home screen: the pinned albums as a small slideshow. Just the tile while no album is pinned. -->
<script lang="ts">
	import { getFrame } from '#lib/remote/immich.remote.js';
	import type { IntegrationInfo } from '../types';
	import HomeTile from '#lib/components/dash/HomeTile.svelte';
	import Badge from '#lib/components/ui/Badge.svelte';
	import { isFresh } from './types';
	import Ambient from './Ambient.svelte';

	let { integration }: { integration: IntegrationInfo } = $props();

	const data = $derived(getFrame(integration.id));
	const photos = $derived(data.current?.photos ?? []);
	const fresh = $derived(photos.filter((p) => isFresh(p)).length);
	const albums = $derived(data.current?.pins.map((p) => p.name).join(', ') ?? '');
</script>

{#if photos.length}
	<HomeTile {integration}>
		{#snippet background()}
			<Ambient {integration} seconds={15} />
		{/snippet}
		{#snippet badge()}
			{#if fresh}
				<Badge tone="solid">{fresh} new</Badge>
			{/if}
		{/snippet}
		<span class="truncate text-sm text-white/85">{albums}</span>
	</HomeTile>
{:else}
	<HomeTile {integration}>
		<span class="text-sm text-muted">No album pinned</span>
	</HomeTile>
{/if}
