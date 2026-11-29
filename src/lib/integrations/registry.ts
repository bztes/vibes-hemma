/**
 * The components of every integration type. The shared screens render from here, so a new
 * type is added in one place; a missing type does not compile.
 */
import type { Component } from 'svelte';
import type { IntegrationInfo, IntegrationKind } from './types';
import HubView from './espmatter-hub/HubView.svelte';
import HubQuick from './espmatter-hub/Quick.svelte';
import MusicView from './subsonic/MusicView.svelte';
import MusicQuick from './subsonic/Quick.svelte';
import PlayerAudio from './subsonic/PlayerAudio.svelte';
import PhotosView from './immich/PhotosView.svelte';
import PhotosQuick from './immich/Quick.svelte';
import ImmichServices from './immich/Services.svelte';
import WeatherView from './weather/WeatherView.svelte';
import WeatherQuick from './weather/Quick.svelte';

export interface IntegrationParts {
	/** the full-screen view */
	View: Component<{ integration: IntegrationInfo }>;
	/** the controls on the home screen; renders nothing while it has nothing to offer */
	Quick?: Component<{ integration: IntegrationInfo; onopen: () => void }>;
	/** always mounted in the dashboard layout, with all integrations of the type */
	Services?: Component<{ integrations: IntegrationInfo[] }>;
}

export const PARTS = {
	'espmatter-hub': { View: HubView, Quick: HubQuick },
	subsonic: { View: MusicView, Quick: MusicQuick, Services: PlayerAudio },
	immich: { View: PhotosView, Quick: PhotosQuick, Services: ImmichServices },
	weather: { View: WeatherView, Quick: WeatherQuick }
} satisfies Record<IntegrationKind, IntegrationParts>;

/** The parts of a type as stored (a row can hold a type this version does not know). */
export const partsOf = (type: string): IntegrationParts | undefined =>
	(PARTS as Record<string, IntegrationParts>)[type];

/** The types that need something on every screen, with their Services. */
export const SERVICES = Object.entries(PARTS as Record<IntegrationKind, IntegrationParts>).flatMap(
	([kind, p]) => (p.Services ? [{ kind: kind as IntegrationKind, Services: p.Services }] : [])
);
