/** The full-screen picture frame; <Frame> in the dashboard layout shows it over everything. */
import type { IntegrationInfo } from '../types';

export interface FrameRequest {
	integration: IntegrationInfo;
	/** a slideshow of this album instead of the pinned albums */
	album?: { id: string; name: string };
	/** shown first, e.g. the photos a notification was about */
	first?: string[];
}

class FrameState {
	current = $state<FrameRequest | null>(null);

	show(request: FrameRequest) {
		this.current = request;
	}

	close() {
		this.current = null;
	}
}

export const frame = new FrameState();
