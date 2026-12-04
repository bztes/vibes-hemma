import type { Integration } from '../registry';
import View from './MusicView.svelte';
import Tile from './Tile.svelte';
import Glance from './Glance.svelte';
import Services from './PlayerAudio.svelte';

export default { provider: 'subsonic', View, Tile, Glance, Services } satisfies Integration;
