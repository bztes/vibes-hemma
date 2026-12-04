<!-- The pinned albums as a slideshow, new photos first: the ambient screen's background and the home tile's. -->
<script lang="ts">
	import { getFrame } from '#lib/remote/immich.remote.js';
	import type { IntegrationInfo } from '../types';
	import { freshIds } from './types';
	import Slideshow from './Slideshow.svelte';

	let { integration, seconds }: { integration: IntegrationInfo; seconds?: number } = $props();

	const photos = $derived(getFrame(integration.id).current?.photos ?? []);
</script>

{#if photos.length}
	<Slideshow
		integration={integration.id}
		photos={photos.map((p) => p.id)}
		fresh={freshIds(photos)}
		{seconds}
		class="absolute inset-0"
	/>
{/if}
