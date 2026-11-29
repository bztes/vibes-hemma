/**
 * The `state` of an integration: a JSON object each type shapes as it needs. Integrations keep
 * their data here rather than in tables of their own, so the schema stays the same whatever
 * types there are.
 */
import { eq } from 'drizzle-orm';
import { db } from '#lib/server/db/index.js';
import { integration } from '#lib/server/db/schema.js';

/** Changes to one integration's state, one after the other (read, change, write). */
const queues = new Map<string, Promise<unknown>>();

export async function readState<T extends object>(id: string): Promise<Partial<T>> {
	const [row] = await db
		.select({ state: integration.state })
		.from(integration)
		.where(eq(integration.id, id));
	return (row?.state ?? {}) as Partial<T>;
}

/**
 * Hands the current state to `change`, which edits it in place, and saves it; resolves with
 * what `change` returns. Calls for the same integration wait for each other, so none is lost. Keep slow
 * work (requests to the service) outside of `change`.
 */
export function updateState<T extends object, R = void>(
	id: string,
	change: (state: Partial<T>) => R | Promise<R>
): Promise<R> {
	const run = (queues.get(id) ?? Promise.resolve()).then(async () => {
		const state = await readState<T>(id);
		const result = await change(state);
		await db.update(integration).set({ state }).where(eq(integration.id, id));
		return result;
	});
	// the next change waits for this one, failed or not
	const tail: Promise<unknown> = run
		.catch(() => {})
		.finally(() => {
			if (queues.get(id) === tail) queues.delete(id);
		});
	queues.set(id, tail);
	return run;
}
