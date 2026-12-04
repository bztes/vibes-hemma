/** The album viewer the layout shows over everything. */
import { closeLayer, layer, openLayer } from '#lib/layers.svelte.js';
import type { IntegrationInfo } from '../types';

/** An album full screen in the <Lightbox>, at the new photos a notification was about. */
export interface ViewerRequest {
	integration: IntegrationInfo;
	album: string;
	albumName: string;
	/** the new assets: it opens at the first of them in the album */
	start: string[];
}

class ViewerState {
	/** a layer: back closes it */
	get current() {
		return layer<ViewerRequest>('viewer') ?? null;
	}

	show(request: ViewerRequest) {
		openLayer('viewer', request);
	}

	close() {
		closeLayer('viewer');
	}
}

export const viewer = new ViewerState();
