<!-- An album in the <Lightbox>, opened at the first of the new photos a notification was about. -->
<script lang="ts">
	import { getAlbumAssets } from '#lib/remote/immich.remote.js';
	import { viewer, type ViewerRequest } from './viewer.svelte';
	import Lightbox from './Lightbox.svelte';

	let { request }: { request: ViewerRequest } = $props();

	const photos = $derived(
		await getAlbumAssets({ integration: request.integration.id, album: request.album })
	);

	const start = $derived(new Set(request.start));
	// overridden by the Lightbox while going through the album
	let index = $derived(
		Math.max(
			0,
			photos.findIndex((p) => start.has(p.id))
		)
	);
</script>

{#if photos.length}
	<Lightbox
		integration={request.integration.id}
		{photos}
		album={request.albumName}
		bind:index
		onclose={() => viewer.close()}
	/>
{:else}
	<button
		class="fixed inset-0 z-[45] grid place-items-center bg-black text-white/70"
		onclick={() => viewer.close()}
	>
		The album is empty.
	</button>
{/if}
