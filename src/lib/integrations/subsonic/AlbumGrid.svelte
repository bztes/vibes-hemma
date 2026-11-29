<script lang="ts">
	import AlbumCard from './AlbumCard.svelte';
	import type { Album } from './types';

	interface Props {
		integration: string;
		albums: Album[];
		/** the year instead of the artist, on an artist's page */
		showYear?: boolean;
		onopen: (id: string) => void;
	}

	let { integration, albums, showYear = false, onopen }: Props = $props();
</script>

<div
	class="grid grid-cols-[repeat(auto-fill,minmax(9rem,1fr))] gap-4 md:grid-cols-[repeat(auto-fill,minmax(10.5rem,1fr))]"
>
	{#each albums as a (a.id)}
		<AlbumCard
			{integration}
			album={a}
			detail={showYear ? (a.year ? String(a.year) : '') : undefined}
			{onopen}
		/>
	{/each}
</div>
