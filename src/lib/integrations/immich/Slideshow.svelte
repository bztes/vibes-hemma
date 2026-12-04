<!--
	Photos one after another with a cross-fade. New photos (see `fresh`) come first,
	the rest in random order. Photos that turn up later are shown next if fresh, else at the end.
-->
<script lang="ts">
	import { untrack } from 'svelte';
	import { fade } from 'svelte/transition';
	import { screen } from '#lib/screen.svelte.js';
	import { isShown } from '#lib/shown.svelte.js';
	import { photoUrl, type SlideshowControls } from './types';

	interface Props {
		integration: string;
		/** asset ids */
		photos: string[];
		/** shown first, in this order */
		fresh?: string[];
		seconds?: number;
		/** position it with `class` (e.g. absolute inset-0); `contain` shows the whole photo on a blurred copy of itself */
		fit?: 'cover' | 'contain';
		paused?: boolean;
		class?: string;
		/** the shown asset */
		current?: string;
		/** filled in by the slideshow, for buttons outside of it */
		controls?: SlideshowControls;
	}

	let {
		integration,
		photos,
		fresh = [],
		seconds = 12,
		fit = 'cover',
		paused = false,
		class: className,
		current = $bindable(),
		controls = $bindable()
	}: Props = $props();

	function shuffle<T>(list: T[]) {
		for (let i = list.length - 1; i > 0; i--) {
			const j = Math.floor(Math.random() * (i + 1));
			[list[i], list[j]] = [list[j], list[i]];
		}
		return list;
	}

	const inSight = isShown();

	let order = $state<string[]>([]);
	let index = $state(0);

	// keep the order when the photos change: drop the gone ones, put the new ones in
	$effect(() => {
		const all = new Set(photos);
		const ahead = [...new Set(fresh)].filter((id) => all.has(id));
		untrack(() => arrange(all, ahead));
	});

	function arrange(all: Set<string>, ahead: string[]) {
		// where the shown photo is once the gone ones are out
		const at = order.slice(0, index).filter((id) => all.has(id)).length;
		const kept = order.filter((id) => all.has(id));
		const known = new Set(kept);
		const lead = ahead.filter((id) => !known.has(id));
		const leading = new Set(lead);
		const rest = shuffle(photos.filter((id) => !known.has(id) && !leading.has(id)));
		if (!kept.length) {
			order = [...lead, ...rest];
			index = 0;
		} else {
			const cut = Math.min(at + 1, kept.length);
			order = [...kept.slice(0, cut), ...lead, ...kept.slice(cut), ...rest];
			index = Math.min(at, order.length - 1);
		}
	}

	/** the photo to show; `shown` turns to it once it has loaded */
	const photo = $derived(order[index]);
	const upcoming = $derived(order[(index + 1) % order.length]);
	/** the photo on screen: the one before stays until the next is loaded, so it never fades in half done */
	let shown = $state<string>();

	$effect(() => {
		const id = photo;
		if (!id) {
			shown = undefined;
			return;
		}
		if (id === untrack(() => shown)) return;
		let gone = false;
		let skip: ReturnType<typeof setTimeout> | undefined;
		const img = new Image();
		img.src = photoUrl(integration, id, 'preview');
		img.decode().then(
			() => {
				if (!gone) shown = id;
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

	$effect(() => {
		current = shown;
	});

	function next() {
		if (!order.length) return;
		if (index + 1 >= order.length) {
			// a new round in a new order, without the last photo coming right again
			const last = order[index];
			order = shuffle([...order]);
			if (order[0] === last && order.length > 1) order.push(order.shift()!);
			index = 0;
		} else index++;
	}

	function previous() {
		if (!order.length) return;
		index = (index - 1 + order.length) % order.length;
	}

	controls = { next, previous };

	$effect(() => {
		// counts from when a photo is on screen, not from when it was asked for
		void shown;
		// while the screen is off or it is out of sight it stays on this photo, and goes on from it after
		if (paused || screen.off || !inSight() || order.length < 2) return;
		const id = setTimeout(next, seconds * 1000);
		return () => clearTimeout(id);
	});

	// load the next photo while this one is shown, so it is there when it fades in
	$effect(() => {
		if (!upcoming || upcoming === photo) return;
		const img = new Image();
		img.src = photoUrl(integration, upcoming, 'preview');
	});
</script>

<div class={['overflow-hidden bg-black', className]}>
	{#key shown}
		{#if shown}
			{@const src = photoUrl(integration, shown, 'preview')}
			<div class="absolute inset-0" transition:fade={{ duration: 1200 }}>
				{#if fit === 'contain'}
					<img
						{src}
						alt=""
						aria-hidden="true"
						class="absolute inset-0 size-full scale-110 object-cover opacity-60 blur-2xl"
					/>
				{/if}
				<img
					{src}
					alt=""
					class={['relative size-full', fit === 'contain' ? 'object-contain' : 'object-cover']}
				/>
			</div>
		{/if}
	{/key}
</div>
