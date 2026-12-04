<!--
	Photos one after another with a cross-fade, in the given order and round again. When the list
	changes it goes on from the photo on screen.
-->
<script lang="ts">
	import { untrack } from 'svelte';
	import { fade } from 'svelte/transition';
	import { screen } from '#lib/screen.svelte.js';
	import { isShown } from '#lib/shown.svelte.js';

	interface Props {
		/** image addresses */
		photos: string[];
		seconds?: number;
		/** position it with `class` (e.g. absolute inset-0); the photos cover it */
		class?: string;
	}

	let { photos, seconds = 12, class: className }: Props = $props();

	const inSight = isShown();

	let index = $state(0);
	/** the photo on screen: the one before stays until the next is loaded, so it never fades in half done */
	let shown = $state<string>();

	// the list changed: on from the photo on screen, or from the same place if it is gone
	$effect(() => {
		const list = photos;
		untrack(() => {
			const at = shown ? list.indexOf(shown) : -1;
			index = at >= 0 ? at : Math.min(index, Math.max(list.length - 1, 0));
		});
	});

	/** the photo to show; `shown` turns to it once it has loaded */
	const photo = $derived(photos[index]);
	const upcoming = $derived(photos[(index + 1) % photos.length]);

	const next = () => {
		if (photos.length) index = (index + 1) % photos.length;
	};

	$effect(() => {
		const src = photo;
		if (!src) {
			shown = undefined;
			return;
		}
		if (src === untrack(() => shown)) return;
		let gone = false;
		let skip: ReturnType<typeof setTimeout> | undefined;
		const img = new Image();
		img.src = src;
		img.decode().then(
			() => {
				if (!gone) shown = src;
			},
			() => {
				// broken or gone: on to the next one, after a moment in case they all are
				if (!gone) skip = setTimeout(next, 2000);
			}
		);
		return () => {
			gone = true;
			clearTimeout(skip);
			// stop loading a photo that was skipped past
			if (!img.complete) img.src = '';
		};
	});

	// a boolean, so a changed list does not restart the count
	const several = $derived(photos.length > 1);

	$effect(() => {
		// counts from when a photo is on screen, not from when it was asked for
		void shown;
		// while the screen is off or it is out of sight it stays on this photo, and goes on from it after
		if (screen.off || !inSight() || !several) return;
		const id = setTimeout(next, seconds * 1000);
		return () => clearTimeout(id);
	});

	// load the next photo while this one is shown, so it is there when it fades in
	$effect(() => {
		if (upcoming && upcoming !== photo) new Image().src = upcoming;
	});
</script>

<div class={['overflow-hidden bg-black', className]}>
	{#key shown}
		{#if shown}
			<div class="absolute inset-0" transition:fade={{ duration: 1200 }}>
				<img src={shown} alt="" class="size-full object-cover" />
			</div>
		{/if}
	{/key}
</div>
