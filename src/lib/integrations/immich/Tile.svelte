<!--
	Home screen: the pinned albums as a small slideshow, and how many new photos were not looked at
	yet. Just the tile while no album is pinned.
-->
<script lang="ts">
	import { getFrame } from '#lib/remote/immich.remote.js';
	import type { IntegrationInfo } from '../types';
	import HomeTile from '#lib/components/dash/HomeTile.svelte';
	import Badge from '#lib/components/ui/Badge.svelte';
	import Slideshow from '#lib/components/dash/Slideshow.svelte';
	import { unseenPhotos } from './types';
	import { ambientPhotos } from './ambient';

	let { integration }: { integration: IntegrationInfo } = $props();

	const frame = $derived(getFrame(integration.id).current);
	const fresh = $derived(frame ? unseenPhotos(frame).length : 0);
	const albums = $derived(frame?.pins.map((p) => p.name).join(', ') ?? '');
	const photos = $derived(ambientPhotos(integration));
</script>

{#if frame?.photos.length}
	<HomeTile {integration}>
		{#snippet background()}
			<Slideshow {photos} seconds={15} class="absolute inset-0" />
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
