import type { Integration } from '../registry';
import View from './PhotosView.svelte';
import Tile from './Tile.svelte';
import Glance from './Glance.svelte';
import Services from './Services.svelte';
import { ambientPhotos } from './ambient';

export default {
	provider: 'immich',
	View,
	Tile,
	Glance,
	Services,
	ambientPhotos
} satisfies Integration;
