<!-- A Subsonic server: albums, artists, playlists, search, and the tablet's player. -->
<script lang="ts">
	import { tick } from 'svelte';
	import { ChevronLeft, ListMusic, Search, Shuffle, X } from '@lucide/svelte';
	import { getRandomSongs } from '#lib/remote/subsonic.remote.js';
	import Button from '#lib/components/ui/Button.svelte';
	import { notifier } from '#lib/notifications.svelte.js';
	import ViewState from '../ViewState.svelte';
	import type { IntegrationInfo } from '../types';
	import { player } from './player.svelte';
	import Home from './Home.svelte';
	import Albums from './Albums.svelte';
	import Artists from './Artists.svelte';
	import ArtistDetail from './ArtistDetail.svelte';
	import Detail from './Detail.svelte';
	import Results from './Results.svelte';
	import NowPlaying from './NowPlaying.svelte';
	import Queue from './Queue.svelte';

	let { integration }: { integration: IntegrationInfo } = $props();

	const notify = $derived(notifier(integration));

	type Tab = 'home' | 'albums' | 'artists';
	/** `scroll`: where the page below it was scrolled to */
	type Page = { kind: 'album' | 'playlist' | 'artist'; id: string; scroll: number };

	const tabs: { value: Tab; label: string }[] = [
		{ value: 'home', label: 'Home' },
		{ value: 'albums', label: 'Albums' },
		{ value: 'artists', label: 'Artists' }
	];

	let tab = $state<Tab>('home');
	/** pages opened on top of the tab; back goes one down */
	let stack = $state<Page[]>([]);
	const page = $derived(stack.at(-1));
	let query = $state('');
	const searching = $derived(query.trim().length >= 2);
	let queueOpen = $state(false);

	let scroller: HTMLElement;

	function show(kind: Page['kind'], id: string) {
		if (page?.kind === kind && page.id === id) return;
		stack.push({ kind, id, scroll: scroller.scrollTop });
		scroller.scrollTo({ top: 0 });
	}

	async function back() {
		const top = stack.pop();
		await tick();
		if (top) scroller.scrollTo({ top: top.scroll });
	}

	function pick(t: Tab) {
		tab = t;
		stack = [];
		scroller.scrollTo({ top: 0 });
	}

	async function shuffle() {
		try {
			player.play(integration.id, await getRandomSongs(integration.id));
		} catch (e) {
			notify.error('Could not shuffle', e, { key: 'shuffle' });
		}
	}
</script>

<div class="flex size-full flex-col">
	<div bind:this={scroller} class="min-h-0 flex-1 scrollbar-thin overflow-y-auto">
		<div class="mx-auto grid max-w-6xl gap-6 px-4 pt-6 pb-10 md:px-10 md:pt-10">
			<header class="flex flex-wrap items-center gap-3">
				{#if page && !searching}
					<Button variant="ghost" size="icon" aria-label="Back" onclick={back}>
						<ChevronLeft />
					</Button>
				{:else}
					<h1 class="text-3xl font-bold tracking-tight">{integration.name}</h1>
				{/if}
				<div class="mr-auto flex gap-1 rounded-full bg-surface p-1" role="tablist">
					{#each tabs as t (t.value)}
						{@const active = tab === t.value && !page && !searching}
						<button
							role="tab"
							aria-selected={active}
							class={[
								'h-9 rounded-full px-4 text-sm font-medium transition-colors',
								active ? 'bg-raised text-fg shadow-sm' : 'text-muted hover:text-fg'
							]}
							onclick={() => {
								query = '';
								pick(t.value);
							}}
						>
							{t.label}
						</button>
					{/each}
				</div>
				<label
					class="flex h-11 w-full items-center gap-2 rounded-full bg-surface px-4 text-muted focus-within:ring-2 focus-within:ring-ring/40 sm:w-72"
				>
					<Search class="size-4 shrink-0" />
					<input
						type="search"
						enterkeyhint="search"
						class="min-w-0 flex-1 bg-transparent text-fg outline-none placeholder:text-muted [&::-webkit-search-cancel-button]:hidden"
						placeholder="Search artists, albums, songs"
						bind:value={query}
						onkeydown={(e) => {
							if (e.key === 'Escape') query = '';
						}}
					/>
					{#if query}
						<button aria-label="Clear search" onclick={() => (query = '')}>
							<X class="size-4" />
						</button>
					{/if}
				</label>
				{#if !page && !searching && tab === 'home'}
					<Button onclick={shuffle}><Shuffle />Shuffle all</Button>
				{/if}
			</header>

			<ViewState name={integration.name}>
				{#if searching}
					<Results
						integration={integration.id}
						{query}
						onopen={(kind: 'album' | 'artist', id: string) => {
							query = '';
							show(kind, id);
						}}
					/>
				{:else if page}
					{#key `${page.kind}:${page.id}`}
						{#if page.kind === 'artist'}
							<ArtistDetail
								integration={integration.id}
								id={page.id}
								onopen={(id: string) => show('album', id)}
							/>
						{:else}
							<Detail
								integration={integration.id}
								kind={page.kind}
								id={page.id}
								onartist={(id: string) => show('artist', id)}
							/>
						{/if}
					{/key}
				{/if}
				<!-- stays mounted under an opened page, so back keeps the loaded albums -->
				<div class="grid gap-6" hidden={!!page || searching}>
					{#if tab === 'albums'}
						<Albums integration={integration.id} onopen={(id: string) => show('album', id)} />
					{:else if tab === 'artists'}
						<Artists integration={integration.id} onopen={(id: string) => show('artist', id)} />
					{:else}
						<Home integration={integration.id} onopen={show} />
					{/if}
				</div>
			</ViewState>
		</div>
	</div>

	{#if player.current}
		<NowPlaying
			onqueue={() => (queueOpen = true)}
			onalbum={player.integration === integration.id
				? (id: string) => {
						query = '';
						show('album', id);
					}
				: undefined}
		/>
	{:else}
		<div
			class="flex items-center justify-center gap-2 border-t border-line py-3 text-sm text-muted"
		>
			<ListMusic class="size-4" />Pick an album or playlist to start
		</div>
	{/if}
</div>

<Queue bind:open={queueOpen} />
