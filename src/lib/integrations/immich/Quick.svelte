<!-- Home screen: the pinned albums as a small picture frame. Nothing while no album is pinned. -->
<script lang="ts">
	import { Expand, Images } from '@lucide/svelte';
	import { getFrame } from '#lib/remote/immich.remote.js';
	import { iconFor } from '#lib/icons.js';
	import { homeSize, type IntegrationInfo } from '../types';
	import HomeTile from '#lib/components/dash/HomeTile.svelte';
	import { frame } from './frame.svelte';
	import { isFresh } from './types';
	import Slideshow from './Slideshow.svelte';

	let { integration, onopen }: { integration: IntegrationInfo; onopen: () => void } = $props();

	const Icon = $derived(iconFor(integration.icon));
	const data = $derived(getFrame(integration.id));
	const photos = $derived(data.current?.photos ?? []);
	const fresh = $derived(
		photos
			.filter((p) => isFresh(p))
			.sort((a, b) => b.seenAt - a.seenAt)
			.map((p) => p.id)
	);
	const albums = $derived(data.current?.pins.map((p) => p.name).join(', ') ?? '');
	/** the photo the tile shows, so the frame opens on it */
	let current = $state<string>();
</script>

{#if photos.length}
	<HomeTile size={homeSize(integration)} class="flex flex-col bg-surface">
		<button
			class="group relative block aspect-video w-full flex-1"
			aria-label="Open the picture frame"
			onclick={() => frame.show({ integration, first: current ? [current] : undefined })}
		>
			<Slideshow
				bind:current
				integration={integration.id}
				photos={photos.map((p) => p.id)}
				{fresh}
				seconds={15}
				class="absolute inset-0"
			/>
			<span
				class="absolute top-3 right-3 grid size-10 place-items-center rounded-full bg-black/40 text-white opacity-80 backdrop-blur transition-opacity group-hover:opacity-100"
			>
				<Expand class="size-5" />
			</span>
			{#if fresh.length}
				<span
					class="absolute top-3 left-3 rounded-full bg-primary px-3 py-1 text-xs font-semibold text-primary-foreground"
				>
					{fresh.length} new
				</span>
			{/if}
		</button>
		<div class="flex shrink-0 items-center gap-3 px-4 py-3">
			<button
				class="flex min-w-0 items-center gap-2 text-sm font-semibold text-muted hover:text-fg [&_svg]:size-4 [&_svg]:shrink-0"
				onclick={onopen}
			>
				<Icon /><span class="truncate">{integration.name} · {albums}</span>
			</button>
			<span class="ml-auto flex shrink-0 items-center gap-1.5 text-xs text-muted">
				<Images class="size-3.5" />{photos.length}
			</span>
		</div>
	</HomeTile>
{/if}
