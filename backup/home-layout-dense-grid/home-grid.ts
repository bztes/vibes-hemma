import { createContext } from 'svelte';

/** The home screen grid as its tiles need it: its column count and the space between tiles. */
export interface HomeGrid {
	readonly cols: number;
	readonly gap: number;
}

export const [getHomeGrid, setHomeGrid] = createContext<HomeGrid>();
