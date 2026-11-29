import * as v from 'valibot';
import { query } from '$app/server';
import { weatherOf } from '#lib/server/integrations/index.js';
import { service } from '#lib/server/integrations/http.js';

/** Current weather and forecast; the server fetches it at most once an hour. */
export const getWeather = query(v.string(), async (integration) =>
	service(() => weatherOf(integration))
);
