/**
 * The components of every integration type. The shared screens render from here, so a new
 * type is added in one place; a missing type does not compile.
 */
import type { Component } from 'svelte';
import type { IntegrationInfo, IntegrationKind } from './types';
import HubView from './espmatter-hub/HubView.svelte';
import HubTile from './espmatter-hub/Tile.svelte';
import MusicView from './subsonic/MusicView.svelte';
import MusicTile from './subsonic/Tile.svelte';
import MusicGlance from './subsonic/Glance.svelte';
import PlayerAudio from './subsonic/PlayerAudio.svelte';
import PhotosView from './immich/PhotosView.svelte';
import PhotosTile from './immich/Tile.svelte';
import PhotosGlance from './immich/Glance.svelte';
import ImmichServices from './immich/Services.svelte';
import { ambientPhotos } from './immich/ambient';
import WeatherView from './weather/WeatherView.svelte';
import WeatherTile from './weather/Tile.svelte';
import WeatherGlance from './weather/Glance.svelte';

export interface IntegrationParts {
	/** the full-screen view */
	View: Component<{ integration: IntegrationInfo }>;
	/** the tile on the home screen (a <HomeTile> with a live glance); without one, icon and name */
	Tile?: Component<{ integration: IntegrationInfo }>;
	/**
	 * image addresses for the ambient screen's slideshow, in the order to show them; the photos of
	 * all integrations that have some play one after another. Called in a reactive context.
	 */
	ambientPhotos?: (integration: IntegrationInfo) => string[];
	/**
	 * a small glance on the ambient screen, white on the background, in an <AmbientTap>; nothing
	 * while nothing is up
	 */
	Glance?: Component<{ integration: IntegrationInfo }>;
	/** always mounted in the dashboard layout, with all integrations of the type */
	Services?: Component<{ integrations: IntegrationInfo[] }>;
}

export const PARTS = {
	'espmatter-hub': { View: HubView, Tile: HubTile },
	subsonic: { View: MusicView, Tile: MusicTile, Glance: MusicGlance, Services: PlayerAudio },
	immich: {
		View: PhotosView,
		Tile: PhotosTile,
		ambientPhotos,
		Glance: PhotosGlance,
		Services: ImmichServices
	},
	weather: { View: WeatherView, Tile: WeatherTile, Glance: WeatherGlance }
} satisfies Record<IntegrationKind, IntegrationParts>;

/** The parts of a type as stored (a row can hold a type this version does not know). */
export const partsOf = (type: string): IntegrationParts | undefined =>
	(PARTS as Record<string, IntegrationParts>)[type];

/** The types that need something on every screen, with their Services. */
export const SERVICES = Object.entries(PARTS as Record<IntegrationKind, IntegrationParts>).flatMap(
	([kind, p]) => (p.Services ? [{ kind: kind as IntegrationKind, Services: p.Services }] : [])
);
