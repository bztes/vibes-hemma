import { error } from '@sveltejs/kit';
import { eq } from 'drizzle-orm';
import { db } from '#lib/server/db/index.js';
import { integration } from '#lib/server/db/schema.js';
import type { IntegrationKind } from '#lib/integrations/types.js';
import { Hub, hubServer, type HubConfig } from './espmatter-hub';
import { Subsonic, subsonicServer, type SubsonicConfig } from './subsonic';
import { Immich, immichServer, type ImmichConfig } from './immich';
import { weatherFor, weatherServer, type WeatherConfig } from './weather';
import type { ServerIntegration } from './types';

/** The server side of every integration type; a missing type does not compile. */
const SERVERS = {
	'espmatter-hub': hubServer,
	subsonic: subsonicServer,
	immich: immichServer,
	weather: weatherServer
} satisfies Record<IntegrationKind, ServerIntegration>;

/** The server side of a type as stored (a row can hold a type this version does not know). */
export const serverOf = (type: string): ServerIntegration | undefined =>
	(SERVERS as Record<string, ServerIntegration>)[type];

/** An integration without its `state` (which can be large; read it through state.ts). */
export async function loadIntegration(id: string, type?: IntegrationKind) {
	const [row] = await db
		.select({ id: integration.id, type: integration.type, config: integration.config })
		.from(integration)
		.where(eq(integration.id, id));
	if (!row || (type && row.type !== type)) error(404, 'This integration no longer exists');
	return row;
}

/** The configuration of an integration of one type. */
const configOf = async <C>(id: string, type: IntegrationKind) =>
	(await loadIntegration(id, type)).config as unknown as C;

export const hubOf = async (id: string) => new Hub(await configOf<HubConfig>(id, 'espmatter-hub'));
export const subsonicOf = async (id: string) =>
	new Subsonic(await configOf<SubsonicConfig>(id, 'subsonic'));
export const immichOf = async (id: string) =>
	new Immich(await configOf<ImmichConfig>(id, 'immich'));
export const weatherOf = async (id: string) =>
	weatherFor(id, await configOf<WeatherConfig>(id, 'weather'));

/** Checks a configuration before it is saved; throws a ServiceError with what is wrong. */
export const testConnection = (type: IntegrationKind, config: Record<string, string>) =>
	SERVERS[type].test(config);
