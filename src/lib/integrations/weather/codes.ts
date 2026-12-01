/** WMO weather interpretation codes (as Open-Meteo reports them) to a label and an icon. */
import type { Component } from 'svelte';
import {
	Cloud,
	CloudDrizzle,
	CloudFog,
	CloudHail,
	CloudLightning,
	CloudMoon,
	CloudMoonRain,
	CloudRain,
	CloudRainWind,
	CloudSnow,
	CloudSun,
	CloudSunRain,
	Moon,
	Snowflake,
	Sun
} from '@lucide/svelte';

/** Broad kinds of weather, for colouring a day's hours. In the order of the legend. */
export const SKY = {
	sun: { label: 'Sunny', bg: 'bg-amber-300' },
	clouds: { label: 'Some clouds', bg: 'bg-amber-100' },
	night: { label: 'Clear night', bg: 'bg-indigo-300' },
	overcast: { label: 'Overcast', bg: 'bg-zinc-400' },
	fog: { label: 'Fog', bg: 'bg-zinc-300' },
	drizzle: { label: 'Light rain', bg: 'bg-sky-300' },
	rain: { label: 'Rain', bg: 'bg-sky-500' },
	downpour: { label: 'Heavy rain', bg: 'bg-blue-700' },
	ice: { label: 'Freezing rain', bg: 'bg-teal-400' },
	snow: { label: 'Snow', bg: 'bg-cyan-200' },
	storm: { label: 'Thunderstorm', bg: 'bg-violet-500' }
} as const;

export type SkyKind = keyof typeof SKY;

export interface Condition {
	label: string;
	icon: Component;
	/** text colour class for the icon */
	tone: string;
	/** what colours its hour in the 7-day list */
	kind: SkyKind;
}

const SUN = 'text-amber-500';
const NIGHT = 'text-indigo-400';
const CLOUD = 'text-muted';
const WET = 'text-sky-500';
const SNOW = 'text-cyan-400';
const STORM = 'text-violet-500';

export function condition(code: number, day = true): Condition {
	const c = (label: string, icon: Component, tone: string, kind: SkyKind) => ({
		label,
		icon,
		tone,
		kind
	});
	switch (code) {
		case 0:
			return day ? c('Clear', Sun, SUN, 'sun') : c('Clear', Moon, NIGHT, 'night');
		case 1:
			return day
				? c('Mainly clear', CloudSun, SUN, 'clouds')
				: c('Mainly clear', CloudMoon, NIGHT, 'night');
		case 2:
			return day
				? c('Partly cloudy', CloudSun, SUN, 'clouds')
				: c('Partly cloudy', CloudMoon, NIGHT, 'night');
		case 3:
			return c('Overcast', Cloud, CLOUD, 'overcast');
		case 45:
			return c('Fog', CloudFog, CLOUD, 'fog');
		case 48:
			return c('Freezing fog', CloudFog, CLOUD, 'fog');
		case 51:
			return c('Light drizzle', CloudDrizzle, WET, 'drizzle');
		case 53:
			return c('Drizzle', CloudDrizzle, WET, 'drizzle');
		case 55:
			return c('Heavy drizzle', CloudDrizzle, WET, 'drizzle');
		case 56:
		case 57:
			return c('Freezing drizzle', CloudHail, SNOW, 'ice');
		case 61:
			return c('Light rain', CloudRain, WET, 'drizzle');
		case 63:
			return c('Rain', CloudRain, WET, 'rain');
		case 65:
			return c('Heavy rain', CloudRainWind, WET, 'downpour');
		case 66:
		case 67:
			return c('Freezing rain', CloudHail, SNOW, 'ice');
		case 71:
			return c('Light snow', CloudSnow, SNOW, 'snow');
		case 73:
			return c('Snow', CloudSnow, SNOW, 'snow');
		case 75:
			return c('Heavy snow', CloudSnow, SNOW, 'snow');
		case 77:
			return c('Snow grains', Snowflake, SNOW, 'snow');
		case 80:
			return c('Light showers', day ? CloudSunRain : CloudMoonRain, WET, 'drizzle');
		case 81:
			return c('Showers', day ? CloudSunRain : CloudMoonRain, WET, 'rain');
		case 82:
			return c('Heavy showers', CloudRainWind, WET, 'downpour');
		case 85:
			return c('Snow showers', CloudSnow, SNOW, 'snow');
		case 86:
			return c('Heavy snow showers', CloudSnow, SNOW, 'snow');
		case 95:
			return c('Thunderstorm', CloudLightning, STORM, 'storm');
		case 96:
		case 99:
			return c('Thunderstorm with hail', CloudLightning, STORM, 'storm');
		default:
			return c('Unknown', Cloud, CLOUD, 'overcast');
	}
}
