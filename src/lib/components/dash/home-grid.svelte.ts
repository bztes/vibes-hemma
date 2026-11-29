/*
	The home screen layout, Pinterest style: columns of (about) fixed width, as many as fit, the
	grid centred in the leftover space. Every tile goes where it can sit highest: into the
	shortest column, or the lowest stretch of neighbouring columns for a wide tile. Tiles keep
	their own height; when one changes, everything after it moves along.
*/
import { createContext, untrack } from 'svelte';
import type { TileSize } from '#lib/integrations/types.js';

/** Narrowest a column (an s tile) may be; m is two columns wide, l four. */
const COL_MIN = 140;
/** Widest a column grows to fill the screen; beyond that the grid gets margins instead. */
const COL_MAX = 180;
/** Most columns, reached at about 2560 px wide (m is then 12.5 %). */
const MAX_COLS = 16;

const SPAN: Record<TileSize, number> = { s: 1, m: 2, l: 4 };

export interface Tile {
	readonly size: TileSize;
	/** the tile's content height in px */
	readonly height: number;
}

export interface Place {
	x: number;
	y: number;
	width: number;
}

export class HomeGrid {
	/** space for the grid and the gap between tiles, measured by the home screen */
	space = $state(0);
	gap = $state(16);

	#tiles = $state.raw<Tile[]>([]);

	/** an even number, so two m tiles or half an l tile always fill a row */
	readonly cols = $derived(
		Math.min(
			MAX_COLS,
			Math.max(2, 2 * Math.floor((this.space + this.gap) / (COL_MIN + this.gap) / 2))
		)
	);
	readonly col = $derived(
		Math.max(0, Math.min(COL_MAX, (this.space - (this.cols - 1) * this.gap) / this.cols))
	);
	readonly width = $derived(this.cols * this.col + (this.cols - 1) * this.gap);

	readonly #layout = $derived.by(() => {
		const bottoms = Array<number>(this.cols).fill(0);
		// built anew on every change, never mutated afterwards: no SvelteMap needed
		// eslint-disable-next-line svelte/prefer-svelte-reactivity
		const places = new Map<Tile, Place>();
		for (const tile of this.#tiles) {
			const span = Math.min(SPAN[tile.size], this.cols);
			let start = 0;
			let top = Infinity;
			for (let i = 0; i + span <= this.cols; i++) {
				const t = Math.max(...bottoms.slice(i, i + span));
				if (t < top) [start, top] = [i, t];
			}
			bottoms.fill(top + tile.height + this.gap, start, start + span);
			places.set(tile, {
				x: start * (this.col + this.gap),
				y: top,
				width: span * this.col + (span - 1) * this.gap
			});
		}
		return { places, height: Math.max(0, ...bottoms) - this.gap };
	});

	/** height of the whole grid */
	get height() {
		return Math.max(0, this.#layout.height);
	}

	/** Adds a tile (after all others) and returns the function that removes it again. */
	add(tile: Tile) {
		// untracked: an effect adding a tile must not rerun whenever the list changes
		untrack(() => (this.#tiles = [...this.#tiles, tile]));
		return () => untrack(() => (this.#tiles = this.#tiles.filter((t) => t !== tile)));
	}

	/** where a tile goes; nowhere until it is added */
	place(tile: Tile): Place | undefined {
		return this.#layout.places.get(tile);
	}
}

export const [getHomeGrid, setHomeGrid] = createContext<HomeGrid>();
