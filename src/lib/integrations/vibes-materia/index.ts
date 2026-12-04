import type { Integration } from '../registry';
import View from './HubView.svelte';
import Tile from './Tile.svelte';

export default { provider: 'vibes-materia', View, Tile } satisfies Integration;
