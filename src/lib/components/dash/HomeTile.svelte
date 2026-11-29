<!--
	A tile of the home screen. The size says how many columns wide it is (see TileSize); its height
	is whatever the content needs. Where it goes is up to the home screen's layout (home-grid).
-->
<script lang="ts">
	import type { Snippet } from 'svelte';
	import type { TileSize } from '#lib/integrations/types.js';
	import { getHomeGrid, type Tile } from './home-grid.svelte.js';

	interface Props {
		size: TileSize;
		class?: string;
		children: Snippet;
	}

	let { size, class: className, children }: Props = $props();

	const grid = getHomeGrid();
	let height = $state(0);

	const tile: Tile = {
		get size() {
			return size;
		},
		get height() {
			return height;
		}
	};
	$effect(() => grid.add(tile));

	const place = $derived(grid.place(tile));
</script>

<section
	bind:clientHeight={height}
	class={['absolute top-0 left-0 overflow-hidden rounded-3xl', className]}
	class:invisible={!place}
	style:width="{place?.width ?? 0}px"
	style:translate="{place?.x ?? 0}px {place?.y ?? 0}px"
>
	{@render children()}
</section>
