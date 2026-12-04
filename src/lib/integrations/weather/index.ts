import type { Integration } from '../registry';
import View from './WeatherView.svelte';
import Tile from './Tile.svelte';
import Glance from './Glance.svelte';

export default { provider: 'weather', View, Tile, Glance } satisfies Integration;
