/**
 * The kinds of services the dashboard talks to. Client-safe: only labels and the fields of the
 * connection form. Server code is in `#lib/server/integrations`, views in `./<type>/`.
 */
import type { IconKey } from '#lib/icons.js';

export interface ConfigField {
	key: string;
	label: string;
	hint?: string;
	placeholder?: string;
	/** Never sent back to the browser; left empty when editing, it keeps the stored value. */
	secret?: boolean;
	optional?: boolean;
	kind?: 'url' | 'text';
	/** A fixed choice, shown as a select; the first option is the default. */
	options?: { value: string; label: string }[];
	/** Permissions the credential needs; listed under the field, also while editing. */
	permissions?: { name: string; why: string }[];
}

/**
 * How wide a tile is on the home screen; the home screen places the tiles by itself.
 * The height is always the tile's own: whatever its content needs.
 * s one column of the home screen grid, m two, l four; the grid has as many columns as fit
 * (see HomeScreen), so a tile keeps about its size on any screen.
 */
export type TileSize = 's' | 'm' | 'l';

export interface IntegrationType {
	label: string;
	description: string;
	icon: IconKey;
	fields: ConfigField[];
	/** size of the integration's quick controls on the home screen */
	home: TileSize;
}

export const INTEGRATIONS = {
	'espmatter-hub': {
		label: 'ESPMatter Hub',
		description: 'Lights, plugs, climate, blinds, sensors and scenes of a Matter hub.',
		icon: 'house',
		home: 'm',
		fields: [
			{
				key: 'url',
				label: 'Hub address',
				kind: 'url',
				placeholder: 'https://home.example.com',
				hint: 'The address you open the hub’s web interface with.'
			},
			{
				key: 'user',
				label: 'Hub account',
				optional: true,
				placeholder: 'dashboard',
				hint: 'Recommended: an account created under Accounts on the hub, with grants for the devices the tablets may show. Leave empty to use the device API token instead.'
			},
			{
				key: 'secret',
				label: 'Password or device API token',
				secret: true,
				hint: 'The password of the account above, or – without an account – the device API token from espmatter studio (full admin access).'
			}
		]
	},
	subsonic: {
		label: 'Music (Subsonic)',
		description: 'Albums, playlists and playback from vibes-stream or another OpenSubsonic server.',
		icon: 'music',
		home: 'l',
		fields: [
			{
				key: 'url',
				label: 'Server address',
				kind: 'url',
				placeholder: 'https://stream.example.com'
			},
			{
				key: 'apiKey',
				label: 'App password',
				secret: true,
				hint: 'vibes-stream: Account → App password. The server needs the OpenSubsonic API key extension.'
			}
		]
	},
	immich: {
		label: 'Photos (Immich)',
		description: 'Albums and photos of an Immich server, and a picture frame of pinned albums.',
		icon: 'image',
		home: 'l',
		fields: [
			{
				key: 'url',
				label: 'Server address',
				kind: 'url',
				placeholder: 'https://photos.example.com'
			},
			{
				key: 'apiKey',
				label: 'API key',
				secret: true,
				hint: 'Immich: Account settings → API keys → New API key. Tick only the permissions below.',
				permissions: [
					{ name: 'album.read', why: 'list albums, own and shared' },
					{ name: 'asset.read', why: 'photos of an album, smart search' },
					{ name: 'asset.view', why: 'thumbnails, photos and videos' }
				]
			}
		]
	},
	weather: {
		label: 'Weather',
		description: 'Current weather and a 7-day forecast for any place in the world, by Open-Meteo.',
		icon: 'weather',
		home: 'm',
		fields: [
			{
				key: 'location',
				label: 'Place',
				placeholder: 'Berlin',
				hint: 'A city or town, with a country code if the name is ambiguous (Springfield, US), or coordinates (52.52, 13.40). Test the connection to see which place was found.'
			},
			{
				key: 'units',
				label: 'Units',
				options: [
					{ value: 'metric', label: 'Metric (°C, km/h, mm)' },
					{ value: 'imperial', label: 'Imperial (°F, mph, in)' }
				]
			}
		]
	}
} as const satisfies Record<string, IntegrationType>;

export type IntegrationKind = keyof typeof INTEGRATIONS;

export const INTEGRATION_KINDS = Object.keys(INTEGRATIONS) as [
	IntegrationKind,
	...IntegrationKind[]
];

export const integrationType = (kind: string): IntegrationType | undefined =>
	(INTEGRATIONS as Record<string, IntegrationType>)[kind];

/** What every tablet gets to know about an integration. */
export interface IntegrationInfo {
	id: string;
	type: IntegrationKind;
	name: string;
	icon: string;
}

/** The home screen tile size an integration asks for. */
export const homeSize = (integration: Pick<IntegrationInfo, 'type'>): TileSize =>
	integrationType(integration.type)?.home ?? 'm';
