<!-- One photo or video full screen; swipe or the arrows go through the list. -->
<script lang="ts">
	import { untrack } from 'svelte';
	import { ChevronLeft, ChevronRight, X } from '@lucide/svelte';
	import Button from '#lib/components/ui/Button.svelte';
	import { formatDay, photoUrl, type Photo } from './types';

	interface Props {
		integration: string;
		photos: Photo[];
		/** the album they are from, shown under the date */
		album?: string;
		index: number;
		onclose: () => void;
		/** the last few photos are shown: load more */
		onnearend?: () => void;
	}

	let { integration, photos, album, index = $bindable(), onclose, onnearend }: Props = $props();

	const photo = $derived(photos[index]);

	$effect(() => {
		// untracked: loading more changes state the caller reads
		if (index >= photos.length - 3) untrack(() => onnearend?.());
	});

	// the neighbours load while this one is looked at
	$effect(() => {
		for (const p of [photos[index + 1], photos[index - 1]]) {
			if (p && !p.video) new Image().src = photoUrl(integration, p.id, 'preview');
		}
	});

	const go = (step: number) => {
		const to = index + step;
		if (to >= 0 && to < photos.length) index = to;
	};

	let startX: number | undefined;
</script>

<svelte:window
	onkeydown={(e: KeyboardEvent) => {
		if (e.key === 'Escape') onclose();
		else if (e.key === 'ArrowRight') go(1);
		else if (e.key === 'ArrowLeft') go(-1);
	}}
/>

<div
	class="fixed inset-0 z-[45] flex animate-fade-in flex-col bg-black text-white"
	role="dialog"
	aria-modal="true"
	aria-label={photo?.name ?? 'Photo'}
>
	<header class="flex items-center gap-3 p-3">
		<div class="min-w-0 flex-1 px-2">
			<p class="truncate font-medium">{formatDay(photo?.takenAt)}</p>
			{#if album}<p class="truncate text-xs text-white/60">{album}</p>{/if}
		</div>
		<span class="text-sm text-white/60 tabular-nums">{index + 1} / {photos.length}</span>
		<Button
			size="icon"
			class="bg-white/10 text-white hover:bg-white/20"
			aria-label="Close"
			onclick={onclose}
		>
			<X />
		</Button>
	</header>

	<div
		class="relative min-h-0 flex-1 touch-pan-y"
		onpointerdown={(e) => (startX = e.clientX)}
		onpointerup={(e) => {
			if (startX === undefined) return;
			const dx = e.clientX - startX;
			startX = undefined;
			if (Math.abs(dx) > 60) go(dx < 0 ? 1 : -1);
		}}
		role="presentation"
	>
		{#if photo}
			{#key photo.id}
				{#if photo.video}
					<!-- svelte-ignore a11y_media_has_caption -->
					<video
						src={photoUrl(integration, photo.id, 'video')}
						poster={photoUrl(integration, photo.id, 'preview')}
						class="absolute inset-0 size-full object-contain"
						controls
						autoplay
						playsinline
					></video>
				{:else}
					<img
						src={photoUrl(integration, photo.id, 'preview')}
						alt={photo.name ?? ''}
						class="absolute inset-0 size-full object-contain"
						draggable="false"
					/>
				{/if}
			{/key}
		{/if}

		{#if index > 0}
			<Button
				size="icon-lg"
				class="absolute top-1/2 left-3 -translate-y-1/2 bg-black/40 text-white hover:bg-black/60"
				aria-label="Previous"
				onclick={() => go(-1)}
			>
				<ChevronLeft />
			</Button>
		{/if}
		{#if index < photos.length - 1}
			<Button
				size="icon-lg"
				class="absolute top-1/2 right-3 -translate-y-1/2 bg-black/40 text-white hover:bg-black/60"
				aria-label="Next"
				onclick={() => go(1)}
			>
				<ChevronRight />
			</Button>
		{/if}
	</div>
</div>
