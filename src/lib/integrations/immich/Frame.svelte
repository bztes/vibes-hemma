<!--
	An album's photos full screen, one after another.
	A tap shows the buttons; Escape or the close button ends it.
-->
<script lang="ts">
	import { screen } from '#lib/screen.svelte.js';
	import { fade } from 'svelte/transition';
	import { ChevronLeft, ChevronRight, Pause, Play, X } from '@lucide/svelte';
	import { getAlbumAssets } from '#lib/remote/immich.remote.js';
	import Button from '#lib/components/ui/Button.svelte';
	import type { SlideshowControls } from './types';
	import Slideshow from './Slideshow.svelte';

	let {
		integration,
		album,
		onclose
	}: { integration: string; album: { id: string; name: string }; onclose: () => void } = $props();

	const photos = $derived(
		(await getAlbumAssets({ integration, album: album.id }))
			.filter((a) => !a.video)
			.map((a) => a.id)
	);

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
		if (e.key === 'Escape') onclose();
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
		<Slideshow bind:controls={slideshow} {integration} {photos} {paused} class="absolute inset-0" />
	{:else}
		<p class="grid size-full place-items-center text-white/70">No photos to show yet.</p>
	{/if}

	<!-- the whole picture is the button that shows the controls -->
	<button class="absolute inset-0 cursor-default" aria-label="Show controls" onclick={poke}
	></button>

	<div
		class="pointer-events-none absolute inset-x-0 bottom-0 flex items-end justify-end bg-gradient-to-t from-black/60 to-transparent p-6 pt-24 md:p-10"
	>
		<p class="text-right text-white/80 drop-shadow">{album.name}</p>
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
				onclick={() => onclose()}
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
