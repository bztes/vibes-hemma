import { getWeather } from '#lib/remote/weather.remote.js';
import { poll } from '../poll.svelte.js';
import { condition } from './codes';

/** The server caches for an hour; this only picks up its new forecasts. */
const POLL_MS = 15 * 60_000;

/**
 * The forecast of an integration, kept fresh, with the weather now and today's.
 * Call it in a component's script.
 */
export function liveWeather(integration: () => string) {
	const weather = $derived(getWeather(integration()));
	poll(() => weather, POLL_MS);

	const w = $derived(weather.current);
	const now = $derived(w && condition(w.current.code, w.current.day));
	const today = $derived(w?.days[0]);

	return {
		get query() {
			return weather;
		},
		get w() {
			return w;
		},
		get now() {
			return now;
		},
		get today() {
			return today;
		}
	};
}
