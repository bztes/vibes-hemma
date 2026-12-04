import * as v from 'valibot';
import { error } from '@sveltejs/kit';
import { asc, eq, max } from 'drizzle-orm';
import { command, query } from '$app/server';
import { db } from '#lib/server/db/index.js';
import { integration } from '#lib/server/db/schema.js';
import { requireAdmin } from '#lib/server/auth.js';
import { loadIntegration, testConnection } from '#lib/server/integrations/index.js';
import { service } from '#lib/server/integrations/http.js';
import { ICON_KEYS } from '#lib/icons.js';
import {
	integrationType,
	INTEGRATION_PROVIDERS,
	type IntegrationInfo,
	type IntegrationProvider
} from '#lib/integrations/types.js';

/** All integrations in dock order. Public: every tablet needs them; no settings in here. */
export const listIntegrations = query(async (): Promise<IntegrationInfo[]> =>
	(
		await db
			.select({
				id: integration.id,
				provider: integration.provider,
				name: integration.name,
				icon: integration.icon
			})
			.from(integration)
			.orderBy(asc(integration.sort), asc(integration.createdAt))
	).map((r) => ({ ...r, provider: r.provider as IntegrationProvider }))
);

/** Settings of one integration for the editor; secrets are left out. */
export const getIntegrationConfig = query(v.string(), async (id) => {
	requireAdmin();
	const row = await loadIntegration(id);
	const fields = integrationType(row.provider)?.fields ?? [];
	const config: Record<string, string> = {};
	for (const f of fields) if (!f.secret) config[f.key] = row.config[f.key] ?? '';
	return {
		config,
		secretsSet: fields.filter((f) => f.secret && row.config[f.key]).map((f) => f.key)
	};
});

const input = v.object({
	id: v.optional(v.string()),
	provider: v.picklist(INTEGRATION_PROVIDERS),
	name: v.pipe(
		v.string(),
		v.trim(),
		v.minLength(1, 'Enter a name'),
		v.maxLength(40, 'Use 40 characters or fewer')
	),
	icon: v.picklist(ICON_KEYS, 'Pick an icon'),
	config: v.record(v.string(), v.pipe(v.string(), v.trim(), v.maxLength(500)))
});

/** Validates the fields of the provider; empty secrets keep the stored ones. */
function resolveConfig(
	provider: IntegrationProvider,
	given: Record<string, string>,
	stored: Record<string, string> = {}
) {
	const config: Record<string, string> = {};
	for (const f of integrationType(provider)?.fields ?? []) {
		let value = given[f.key] ?? '';
		if (f.secret && !value) value = stored[f.key] ?? '';
		if (!value && !f.optional) error(400, `${f.label} is missing`);
		if (f.options) {
			if (!value) value = f.options[0].value;
			if (!f.options.some((o) => o.value === value))
				error(400, `${f.label}: pick one of the options`);
		}
		if (f.kind === 'url' && value && !/^https?:\/\/[^\s/]+/i.test(value))
			error(400, `${f.label} has to start with http:// or https://`);
		config[f.key] = value;
	}
	return config;
}

/** Tries the connection without saving. */
export const testIntegration = command(input, async ({ id, provider, config }) => {
	requireAdmin();
	const stored = id ? (await loadIntegration(id)).config : undefined;
	const resolved = resolveConfig(provider, config, stored);
	return service(() => testConnection(provider, resolved));
});

/** Adds an integration (no id) or updates one. The connection is tested first. */
export const saveIntegration = command(input, async ({ id, provider, name, icon, config }) => {
	requireAdmin();
	const stored = id ? await loadIntegration(id) : undefined;
	if (stored && stored.provider !== provider)
		error(400, 'The provider of an integration cannot change');
	const resolved = resolveConfig(provider, config, stored?.config);
	await service(() => testConnection(provider, resolved));
	if (stored) {
		await db
			.update(integration)
			.set({ name, icon, config: resolved })
			.where(eq(integration.id, stored.id));
	} else {
		const [row] = await db.select({ last: max(integration.sort) }).from(integration);
		await db
			.insert(integration)
			.values({ provider, name, icon, config: resolved, sort: (row?.last ?? -1) + 1 });
	}
	void listIntegrations().refresh();
	if (id) void getIntegrationConfig(id).refresh();
	return name;
});

export const deleteIntegration = command(v.string(), async (id) => {
	requireAdmin();
	await db.delete(integration).where(eq(integration.id, id));
	void listIntegrations().refresh();
});

/** Moves an integration one place up or down in the dock. */
export const moveIntegration = command(
	v.object({ id: v.string(), direction: v.picklist(['up', 'down']) }),
	async ({ id, direction }) => {
		requireAdmin();
		const ids = (
			await db
				.select({ id: integration.id })
				.from(integration)
				.orderBy(asc(integration.sort), asc(integration.createdAt))
		).map((a) => a.id);
		const from = ids.indexOf(id);
		const to = from + (direction === 'up' ? -1 : 1);
		if (from === -1 || to < 0 || to >= ids.length) return;
		[ids[from], ids[to]] = [ids[to], ids[from]];
		await db.transaction(async (tx) => {
			for (const [sort, rowId] of ids.entries()) {
				await tx.update(integration).set({ sort }).where(eq(integration.id, rowId));
			}
		});
		void listIntegrations().refresh();
	}
);
