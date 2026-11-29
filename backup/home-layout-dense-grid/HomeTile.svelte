<!--
	A cell of the home screen grid. The size says how many of the grid's columns the tile takes
	(see TileSize); its height is whatever the content needs. Tiles are packed like a masonry wall:
	the grid has thin rows (ROW px), every tile spans as many of them as its content is tall, and the
	grid's dense placement fills the space under short tiles instead of starting a new row under the
	tallest one.

	TODO: switch to native CSS masonry once the tablets' browsers support it
	(`grid-template-rows: masonry`, being standardised as `display: grid-lanes`). Then the home
	screen grid gets that instead of `auto-rows-[4px]`, and the height measuring here goes away:
	ROW, `height` and `grid-row-end`; the tile keeps only its column span.
-->
<script lang="ts">
	import type { Snippet } from 'svelte';
	import type { TileSize } from '#lib/integrations/types.js';
	import { getHomeGrid } from './home-grid.js';

	interface Props {
		size: TileSize;
		class?: string;
		children: Snippet;
	}

	let { size, class: className, children }: Props = $props();

	/** Height of one grid row, must match `auto-rows-[…]` of the home screen grid. */
	const ROW = 4;

	const base: Record<TileSize, number> = { s: 1, m: 2, l: 4 };

	const grid = getHomeGrid();
	let height = $state(0);

	const cols = $derived(Math.min(base[size], grid.cols));
	const rows = $derived(Math.max(1, Math.ceil((height + grid.gap) / ROW)));
</script>

<div class="min-w-0" style:grid-column-end="span {cols}" style:grid-row-end="span {rows}">
	<section bind:clientHeight={height} class={['overflow-hidden rounded-3xl', className]}>
		{@render children()}
	</section>
</div>
