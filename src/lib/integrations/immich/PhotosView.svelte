<!-- An Immich server: albums, an album's photos, smart search, and the picture frame. -->
<script lang="ts">
	import { tick } from 'svelte';
	import { ChevronLeft, Search, X } from '@lucide/svelte';
	import { searchPhotos } from '#lib/remote/immich.remote.js';
	import Button from '#lib/components/ui/Button.svelte';
	import ViewState from '../ViewState.svelte';
	import type { IntegrationInfo } from '../types';
	import Albums from './Albums.svelte';
	import AlbumPage from './AlbumPage.svelte';
	import PhotoGrid from './PhotoGrid.svelte';

	let { integration }: { integration: IntegrationInfo } = $props();

	/** the opened album and where the album list was scrolled to */
	let opened = $state<{ id: string; scroll: number } | null>(null);
	let input = $state('');
	/** searched for on Enter: smart search is too slow to run on every key */
	let query = $state('');
	const searching = $derived(query.length >= 2);

	let scroller: HTMLElement;

	function open(id: string) {
		opened = { id, scroll: scroller.scrollTop };
		scroller.scrollTo({ top: 0 });
	}

	async function back() {
		const scroll = opened?.scroll ?? 0;
		opened = null;
		await tick();
		scroller.scrollTo({ top: scroll });
	}

	function clear() {
		input = '';
		query = '';
	}

	const search = $derived((page: number) =>
		searchPhotos({ integration: integration.id, query, page })
	);
</script>

<div bind:this={scroller} class="size-full scrollbar-thin overflow-y-auto">
	<div class="mx-auto grid max-w-6xl gap-6 px-4 pt-6 pb-10 md:px-10 md:pt-10">
		<header class="flex flex-wrap items-center gap-3">
			{#if opened && !searching}
				<Button variant="ghost" size="icon" aria-label="Back" onclick={back}>
					<ChevronLeft />
				</Button>
			{:else}
				<h1 class="text-3xl font-bold tracking-tight">{integration.name}</h1>
			{/if}
			<form
				class="ml-auto flex h-11 w-full items-center gap-2 rounded-full bg-surface px-4 text-muted focus-within:ring-2 focus-within:ring-ring/40 sm:w-80"
				onsubmit={(e) => {
					e.preventDefault();
					query = input.trim();
				}}
			>
				<Search class="size-4 shrink-0" />
				<input
					type="search"
					enterkeyhint="search"
					class="min-w-0 flex-1 bg-transparent text-fg outline-none placeholder:text-muted [&::-webkit-search-cancel-button]:hidden"
					placeholder="Search photos, e.g. beach at sunset"
					bind:value={input}
					onkeydown={(e) => {
						if (e.key === 'Escape') clear();
					}}
				/>
				{#if input}
					<button type="button" aria-label="Clear search" onclick={clear}>
						<X class="size-4" />
					</button>
				{/if}
			</form>
		</header>

		<ViewState name={integration.name}>
			{#if searching}
				<h2 class="text-lg font-semibold">Photos matching “{query}”</h2>
				<PhotoGrid integration={integration.id} load={search} empty="Nothing found." />
			{:else if opened}
				{#key opened.id}
					<AlbumPage {integration} id={opened.id} />
				{/key}
			{/if}
			<!-- stays mounted under an opened album, so back keeps the list -->
			<div class="grid gap-6" hidden={!!opened || searching}>
				<Albums {integration} onopen={open} />
			</div>
		</ViewState>
	</div>
</div>
