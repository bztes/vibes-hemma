<!-- The whole album library, loaded page by page while scrolling. -->
<script lang="ts">
	import { untrack } from 'svelte';
	import { LoaderCircle } from '@lucide/svelte';
	import { getAlbumPage } from '#lib/remote/subsonic.remote.js';
	import { Pager } from '#lib/pager.svelte.js';
	import Button from '#lib/components/ui/Button.svelte';
	import AlbumGrid from './AlbumGrid.svelte';
	import type { Album } from './types';

	type Sort = 'alphabeticalByName' | 'alphabeticalByArtist' | 'newest';

	interface Props {
		integration: string;
		onopen: (id: string) => void;
	}

	let { integration, onopen }: Props = $props();

	const PAGE = 60;
	const sorts: { value: Sort; label: string }[] = [
		{ value: 'alphabeticalByName', label: 'Title' },
		{ value: 'alphabeticalByArtist', label: 'Artist' },
		{ value: 'newest', label: 'Newest' }
	];

	let sort = $state<Sort>('alphabeticalByName');
	const albums = new Pager<Album, number>();

	$effect(() => {
		const by = sort;
		untrack(() =>
			albums.reset(0, async (offset) => {
				const items = await getAlbumPage({ integration, sort: by, offset, size: PAGE });
				return { items, next: items.length < PAGE ? null : offset + items.length };
			})
		);
	});
</script>

<div class="flex flex-wrap items-center gap-3">
	<h2 class="mr-auto text-lg font-semibold">All albums</h2>
	<div class="flex gap-1 rounded-full bg-surface p-1" role="radiogroup" aria-label="Sort by">
		{#each sorts as s (s.value)}
			<button
				role="radio"
				aria-checked={sort === s.value}
				class={[
					'h-9 rounded-full px-4 text-sm font-medium transition-colors',
					sort === s.value ? 'bg-raised text-fg shadow-sm' : 'text-muted hover:text-fg'
				]}
				onclick={() => (sort = s.value)}
			>
				{s.label}
			</button>
		{/each}
	</div>
</div>

<AlbumGrid {integration} albums={albums.items} {onopen} />

<div {@attach albums.sentinel} class="grid place-items-center py-6 text-sm text-muted">
	{#if albums.failure}
		<div class="grid justify-items-center gap-3">
			<p>Could not load more albums: {albums.failure}</p>
			<Button onclick={albums.more}>Try again</Button>
		</div>
	{:else if albums.loading}
		<LoaderCircle class="size-5 animate-spin" />
	{:else if albums.done && !albums.items.length}
		<p class="py-10">The library is empty.</p>
	{:else if albums.done}
		<p>{albums.items.length} albums</p>
	{/if}
</div>
