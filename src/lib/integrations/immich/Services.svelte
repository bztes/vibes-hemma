<!--
	What Immich needs on every screen: the news watchers and the photo viewer.
	Lives in the layout.
-->
<script lang="ts">
	import type { IntegrationInfo } from '../types';
	import { viewer } from './viewer.svelte';
	import AlbumViewer from './AlbumViewer.svelte';
	import FullscreenBoundary from './FullscreenBoundary.svelte';
	import Watcher from './Watcher.svelte';

	/** the Immich integrations */
	let { integrations: immich }: { integrations: IntegrationInfo[] } = $props();

	// the integration was removed while its viewer was open
	$effect(() => {
		if (viewer.current && !immich.some((i) => i.id === viewer.current?.integration.id))
			viewer.close();
	});
</script>

{#each immich as i (i.id)}
	<Watcher integration={i} />
{/each}

{#if viewer.current}
	{#key viewer.current}
		<FullscreenBoundary onclose={() => viewer.close()}>
			<AlbumViewer request={viewer.current} />
		</FullscreenBoundary>
	{/key}
{/if}
