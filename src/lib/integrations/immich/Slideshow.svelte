<!--
	Photos one after another with a cross-fade. New photos (see `fresh`) and `first` come first,
	the rest in random order. Photos that turn up later are shown next if fresh, else at the end.
-->
<script lang="ts">
	import { untrack } from 'svelte';
	import { fade } from 'svelte/transition';
	import { screen } from '#lib/screen.svelte.js';
	import { photoUrl, type SlideshowControls } from './types';

	interface Props {
		integration: string;
		/** asset ids */
		photos: string[];
		/** shown first, in this order */
		first?: string[];
		/** shown after `first`, before the rest */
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
		first = [],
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

	let order = $state<string[]>([]);
	let index = $state(0);
	/** turns over every time a photo is shown, so the timer starts anew */
	let shown = $state(0);

	// keep the order when the photos change: drop the gone ones, put the new ones in
	$effect(() => {
		const all = new Set(photos);
		const ahead = [...new Set([...first, ...fresh])].filter((id) => all.has(id));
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

	const photo = $derived(order[index]);
	const upcoming = $derived(order[(index + 1) % order.length]);

	$effect(() => {
		current = photo;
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
		shown++;
	}

	function previous() {
		if (!order.length) return;
		index = (index - 1 + order.length) % order.length;
		shown++;
	}

	controls = { next, previous };

	$effect(() => {
		void shown;
		// while the screen is off it stays on this photo, and goes on from it when the screen is on
		if (paused || screen.off || order.length < 2) return;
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
	{#key photo}
		{#if photo}
			{@const src = photoUrl(integration, photo, 'preview')}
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
					onerror={next}
				/>
			</div>
		{/if}
	{/key}
</div>
