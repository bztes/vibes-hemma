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

export interface Condition {
	label: string;
	icon: Component;
	/** text colour class for the icon */
	tone: string;
}

const SUN = 'text-amber-500';
const NIGHT = 'text-indigo-400';
const CLOUD = 'text-muted';
const WET = 'text-sky-500';
const SNOW = 'text-cyan-400';
const STORM = 'text-violet-500';

export function condition(code: number, day = true): Condition {
	const c = (label: string, icon: Component, tone: string) => ({ label, icon, tone });
	switch (code) {
		case 0:
			return day ? c('Clear', Sun, SUN) : c('Clear', Moon, NIGHT);
		case 1:
			return day ? c('Mainly clear', CloudSun, SUN) : c('Mainly clear', CloudMoon, NIGHT);
		case 2:
			return day ? c('Partly cloudy', CloudSun, SUN) : c('Partly cloudy', CloudMoon, NIGHT);
		case 3:
			return c('Overcast', Cloud, CLOUD);
		case 45:
			return c('Fog', CloudFog, CLOUD);
		case 48:
			return c('Freezing fog', CloudFog, CLOUD);
		case 51:
			return c('Light drizzle', CloudDrizzle, WET);
		case 53:
			return c('Drizzle', CloudDrizzle, WET);
		case 55:
			return c('Heavy drizzle', CloudDrizzle, WET);
		case 56:
		case 57:
			return c('Freezing drizzle', CloudHail, SNOW);
		case 61:
			return c('Light rain', CloudRain, WET);
		case 63:
			return c('Rain', CloudRain, WET);
		case 65:
			return c('Heavy rain', CloudRainWind, WET);
		case 66:
		case 67:
			return c('Freezing rain', CloudHail, SNOW);
		case 71:
			return c('Light snow', CloudSnow, SNOW);
		case 73:
			return c('Snow', CloudSnow, SNOW);
		case 75:
			return c('Heavy snow', CloudSnow, SNOW);
		case 77:
			return c('Snow grains', Snowflake, SNOW);
		case 80:
			return c('Light showers', day ? CloudSunRain : CloudMoonRain, WET);
		case 81:
			return c('Showers', day ? CloudSunRain : CloudMoonRain, WET);
		case 82:
			return c('Heavy showers', CloudRainWind, WET);
		case 85:
			return c('Snow showers', CloudSnow, SNOW);
		case 86:
			return c('Heavy snow showers', CloudSnow, SNOW);
		case 95:
			return c('Thunderstorm', CloudLightning, STORM);
		case 96:
		case 99:
			return c('Thunderstorm with hail', CloudLightning, STORM);
		default:
			return c('Unknown', Cloud, CLOUD);
	}
}
