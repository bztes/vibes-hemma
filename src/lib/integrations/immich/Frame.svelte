<!--
	The picture frame: the photos of the pinned albums (or of one album) full screen, with a clock.
	A tap shows the buttons; Escape or the close button ends it.
-->
<script lang="ts">
	import { clock } from '#lib/clock.svelte.js';
	import { screen } from '#lib/screen.svelte.js';
	import { fade } from 'svelte/transition';
	import { ChevronLeft, ChevronRight, Pause, Play, X } from '@lucide/svelte';
	import { getFrame, getSlideshow } from '#lib/remote/immich.remote.js';
	import Button from '#lib/components/ui/Button.svelte';
	import { frame, type FrameRequest } from './frame.svelte';
	import { isFresh, type SlideshowControls } from './types';
	import Slideshow from './Slideshow.svelte';

	let { request }: { request: FrameRequest } = $props();

	const integration = $derived(request.integration.id);

	const pinned = $derived(request.album ? undefined : await getFrame(integration));
	const albumPhotos = $derived(
		request.album ? await getSlideshow({ integration, album: request.album.id }) : undefined
	);

	const photos = $derived(albumPhotos ?? pinned?.photos.map((p) => p.id) ?? []);
	const fresh = $derived(
		(pinned?.photos ?? [])
			.filter((p) => isFresh(p))
			.sort((a, b) => b.seenAt - a.seenAt)
			.map((p) => p.id)
	);
	const pinOf = $derived(new Map(pinned?.photos.map((p) => [p.id, p.pin])));
	const names = $derived(new Map(pinned?.pins.map((p) => [p.id, p.name])));

	let current = $state<string>();
	const albumName = $derived(
		request.album?.name ?? (current ? names.get(pinOf.get(current) ?? '') : undefined)
	);
	const isNew = $derived(!!current && fresh.includes(current));

	let slideshow = $state<SlideshowControls>();
	let controls = $state(false);
	let paused = $state(false);
	let hideControls: ReturnType<typeof setTimeout> | undefined;

	function poke() {
		controls = true;
		clearTimeout(hideControls);
		hideControls = setTimeout(() => (controls = false), 5000);
	}

	$effect(() => () => clearTimeout(hideControls));

	// the screen stays on while the photos play; paused, it goes off after the usual time
	$effect(() => {
		if (!paused) return screen.hold();
	});
</script>

<svelte:window
	onkeydown={(e: KeyboardEvent) => {
		if (e.key === 'Escape') frame.close();
		else if (e.key === 'ArrowRight') slideshow?.next();
		else if (e.key === 'ArrowLeft') slideshow?.previous();
	}}
/>

<div
	class="fixed inset-0 z-[45] animate-fade-in bg-black text-white select-none"
	role="dialog"
	aria-modal="true"
	aria-label="Picture frame"
>
	{#if photos.length}
		<Slideshow
			bind:controls={slideshow}
			bind:current
			{integration}
			{photos}
			first={request.first}
			{fresh}
			{paused}
			fit="contain"
			class="absolute inset-0"
		/>
	{:else}
		<p class="grid size-full place-items-center text-white/70">No photos to show yet.</p>
	{/if}

	<!-- the whole picture is the button that shows the controls -->
	<button class="absolute inset-0 cursor-default" aria-label="Show controls" onclick={poke}
	></button>

	<div
		class="pointer-events-none absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 bg-gradient-to-t from-black/60 to-transparent p-6 pt-24 md:p-10"
	>
		<div>
			<p class="text-5xl font-semibold tabular-nums drop-shadow md:text-6xl">{clock.time}</p>
			<p class="mt-1 text-lg text-white/80 drop-shadow">{clock.date}</p>
		</div>
		{#if albumName}
			<p class="flex items-center gap-2 text-right text-white/80 drop-shadow">
				{#if isNew}
					<span
						class="rounded-full bg-primary px-2.5 py-0.5 text-xs font-semibold text-primary-foreground"
					>
						New
					</span>
				{/if}
				{albumName}
			</p>
		{/if}
	</div>

	{#if controls}
		<div class="absolute top-4 right-4 flex gap-2" transition:fade={{ duration: 150 }}>
			<Button
				size="icon"
				class="bg-black/50 text-white hover:bg-black/70"
				aria-label={paused ? 'Play' : 'Pause'}
				onclick={() => {
					paused = !paused;
					poke();
				}}
			>
				{#if paused}<Play />{:else}<Pause />{/if}
			</Button>
			<Button
				size="icon"
				class="bg-black/50 text-white hover:bg-black/70"
				aria-label="Close"
				onclick={() => frame.close()}
			>
				<X />
			</Button>
		</div>
		{#if photos.length > 1}
			<Button
				size="icon-lg"
				class="absolute top-1/2 left-4 -translate-y-1/2 bg-black/50 text-white hover:bg-black/70"
				aria-label="Previous photo"
				onclick={() => {
					slideshow?.previous();
					poke();
				}}
			>
				<ChevronLeft />
			</Button>
			<Button
				size="icon-lg"
				class="absolute top-1/2 right-4 -translate-y-1/2 bg-black/50 text-white hover:bg-black/70"
				aria-label="Next photo"
				onclick={() => {
					slideshow?.next();
					poke();
				}}
			>
				<ChevronRight />
			</Button>
		{/if}
	{/if}
</div>
