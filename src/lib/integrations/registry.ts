/**
 * The client side of every provider. Each provider folder has an `index.ts` whose default export
 * implements `Integration`; they are found here by glob, so a new provider only adds its folder.
 * A provider of `INTEGRATIONS` without one, or two folders for one provider, fail when this module
 * loads.
 */
import type { Component } from 'svelte';
import { INTEGRATION_PROVIDERS, type IntegrationInfo, type IntegrationProvider } from './types';

export interface Integration {
	/** the provider this implements, a key of `INTEGRATIONS` */
	provider: IntegrationProvider;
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
	/** always mounted in the dashboard layout, with all integrations of the provider */
	Services?: Component<{ integrations: IntegrationInfo[] }>;
}

const modules = import.meta.glob<Integration>('./*/index.ts', { eager: true, import: 'default' });

const INTEGRATIONS = new Map<string, Integration>();
for (const [path, integration] of Object.entries(modules)) {
	const { provider } = integration;
	if (INTEGRATIONS.has(provider))
		throw new Error(`${path}: provider ${provider} is implemented twice`);
	INTEGRATIONS.set(provider, integration);
}
const missing = INTEGRATION_PROVIDERS.filter((provider) => !INTEGRATIONS.has(provider));
if (missing.length) throw new Error(`No ./<provider>/index.ts for ${missing.join(', ')}`);

/** The client side of a provider as stored (a row can hold one this version does not know). */
export const partsOf = (provider: string): Integration | undefined => INTEGRATIONS.get(provider);

/** The providers that need something on every screen, with their Services. */
export const SERVICES = [...INTEGRATIONS.values()].flatMap(({ provider, Services }) =>
	Services ? [{ provider, Services }] : []
);
