<!-- An album: its photos, a slideshow of them, and pinning it to the picture frame. -->
<script lang="ts">
	import { Pin, PinOff, Presentation, Users } from '@lucide/svelte';
	import { closeLayer, layer, openLayer } from '#lib/layers.svelte.js';
	import {
		getAlbumPhotos,
		getFrame,
		getPhotoAlbum,
		pinAlbum,
		unpinAlbum
	} from '#lib/remote/immich.remote.js';
	import Button from '#lib/components/ui/Button.svelte';
	import { notifier } from '#lib/notifications.svelte.js';
	import type { IntegrationInfo } from '../types';
	import { formatRange } from './types';
	import PhotoGrid from './PhotoGrid.svelte';
	import Frame from './Frame.svelte';
	import FullscreenBoundary from './FullscreenBoundary.svelte';

	let { integration, id }: { integration: IntegrationInfo; id: string } = $props();

	const notify = $derived(notifier(integration));
	const album = $derived(await getPhotoAlbum({ integration: integration.id, album: id }));
	const pins = $derived(getFrame(integration.id));
	const pinned = $derived(pins.current?.pins.some((p) => p.album === id) ?? false);
	let busy = $state(false);

	// the slideshow is a layer: back closes it
	const playing = $derived(layer('slideshow') === id);
	const stop = () => closeLayer('slideshow', (v) => v === id);

	const load = $derived((page: number) =>
		getAlbumPhotos({ integration: integration.id, album: id, page })
	);

	async function togglePin() {
		busy = true;
		try {
			const input = { integration: integration.id, album: id };
			if (pinned) {
				await unpinAlbum(input);
				notify.success(`${album.name} is off the picture frame`, undefined, { key: `pin:${id}` });
			} else {
				await pinAlbum(input);
				notify.success(
					`${album.name} is on the picture frame`,
					'New photos in it will show up as notifications.',
					{ key: `pin:${id}` }
				);
			}
		} catch (e) {
			notify.error(pinned ? 'Could not unpin' : 'Could not pin', e, { key: `pin:${id}` });
		} finally {
			busy = false;
		}
	}
</script>

<section class="flex flex-wrap items-end gap-4">
	<div class="grid min-w-0 flex-1 basis-64 gap-1">
		<h2 class="text-3xl font-bold tracking-tight">{album.name}</h2>
		<p class="flex flex-wrap items-center gap-x-2 text-muted">
			<span>{album.assetCount} items</span>
			{#if album.startDate}<span>· {formatRange(album.startDate, album.endDate)}</span>{/if}
			{#if album.shared}
				<span class="flex items-center gap-1">· <Users class="size-4" />Shared</span>
			{/if}
		</p>
		{#if album.description}<p class="mt-1 max-w-prose text-sm">{album.description}</p>{/if}
	</div>
	<div class="flex flex-wrap gap-2">
		<Button
			variant="primary"
			size="lg"
			disabled={!album.assetCount}
			onclick={() => openLayer('slideshow', id)}
		>
			<Presentation />Slideshow
		</Button>
		<Button size="lg" loading={busy} aria-pressed={pinned} onclick={togglePin}>
			{#if pinned}<PinOff />Unpin{:else}<Pin />Pin to frame{/if}
		</Button>
	</div>
</section>

<PhotoGrid integration={integration.id} {load} album={album.name} empty="This album is empty." />

{#if playing}
	<FullscreenBoundary onclose={stop}>
		<Frame integration={integration.id} album={{ id, name: album.name }} onclose={stop} />
	</FullscreenBoundary>
{/if}
