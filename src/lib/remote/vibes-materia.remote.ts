import * as v from 'valibot';
import { command, query } from '$app/server';
import { hubOf } from '#lib/server/integrations/index.js';
import { service } from '#lib/server/integrations/http.js';

/** Devices and scenes. Public like the dashboard itself; the hub account limits what is shown. */
export const getHubState = query(v.string(), async (id) =>
	service(async () => (await hubOf(id)).state())
);

const action = v.variant('do', [
	v.object({ do: v.picklist(['on', 'off', 'toggle', 'open', 'close', 'stop', 'lock', 'unlock']) }),
	v.object({ do: v.literal('level'), percent: v.pipe(v.number(), v.minValue(1), v.maxValue(100)) }),
	v.object({
		do: v.literal('colorTemperature'),
		mireds: v.pipe(v.number(), v.minValue(100), v.maxValue(1000))
	}),
	v.object({
		do: v.literal('position'),
		openPercent: v.pipe(v.number(), v.minValue(0), v.maxValue(100))
	}),
	v.object({
		do: v.literal('setpoint'),
		which: v.picklist(['heat', 'cool']),
		celsius: v.pipe(v.number(), v.minValue(5), v.maxValue(35))
	}),
	v.object({
		do: v.literal('systemMode'),
		mode: v.pipe(v.number(), v.integer(), v.minValue(0), v.maxValue(9))
	}),
	v.object({
		do: v.literal('fanMode'),
		mode: v.pipe(v.number(), v.integer(), v.minValue(0), v.maxValue(6))
	})
]);

export const hubAct = command(
	v.object({
		id: v.string(),
		node: v.pipe(v.number(), v.integer()),
		endpoint: v.pipe(v.number(), v.integer()),
		action
	}),
	async ({ id, node, endpoint, action }) => {
		await service(async () => (await hubOf(id)).act(node, endpoint, action));
		// awaited: the fresh state rides along with the command's response (single-flight)
		await getHubState(id)
			.refresh()
			.catch(() => {});
	}
);

export const activateScene = command(
	v.object({ id: v.string(), scene: v.pipe(v.number(), v.integer()) }),
	async ({ id, scene }) => {
		await service(async () => (await hubOf(id)).activateScene(scene));
		void getHubState(id).refresh();
	}
);
