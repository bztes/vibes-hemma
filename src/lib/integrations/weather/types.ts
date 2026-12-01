/** What the weather integration sends to the tablets. Times are epoch milliseconds. */

export type Units = 'metric' | 'imperial';

export interface WeatherNow {
	time: number;
	temp: number;
	feels: number;
	/** relative humidity in % */
	humidity: number;
	wind: number;
	/** precipitation of the last 15 minutes */
	precipitation: number;
	/** WMO weather code, see `./codes.ts` */
	code: number;
	day: boolean;
}

export interface WeatherHour {
	time: number;
	temp: number;
	/** chance of precipitation in %, null where the model has none */
	rain: number | null;
	code: number;
	day: boolean;
}

export interface WeatherDay {
	/** local midnight of the day */
	date: number;
	code: number;
	min: number;
	max: number;
	/** its hours from midnight on, for the 7-day list */
	hours: WeatherHour[];
	rain: number | null;
	sunrise: number;
	sunset: number;
	uv: number | null;
}

export interface Weather {
	/** the place as found, e.g. "Munich, Bavaria, Germany" */
	place: string;
	/** IANA time zone of the place, for showing its times */
	timezone: string;
	units: Units;
	/** when the dashboard server got it from Open-Meteo */
	fetchedAt: number;
	current: WeatherNow;
	/** the next 24 hours, starting with the current one */
	hours: WeatherHour[];
	/** today and the next six days */
	days: WeatherDay[];
}

export const unitLabels = (units: Units) =>
	units === 'imperial'
		? { temp: '°F', wind: 'mph', precipitation: 'in' }
		: { temp: '°C', wind: 'km/h', precipitation: 'mm' };

/** Temperatures are shown rounded and with a plain degree sign. */
export const degrees = (t: number) => `${Math.round(t)}°`;

/** Formats a time of the weather's place, whatever time zone the tablet has. */
export function placeTime(
	w: Pick<Weather, 'timezone'>,
	time: number,
	opts: Intl.DateTimeFormatOptions
) {
	try {
		return new Date(time).toLocaleString([], { ...opts, timeZone: w.timezone });
	} catch {
		// a zone the browser does not know: the tablet's own
		return new Date(time).toLocaleString([], opts);
	}
}

export const hourLabel = (w: Weather, time: number) =>
	placeTime(w, time, { hour: '2-digit', minute: '2-digit' });
