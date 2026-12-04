import { eq } from 'drizzle-orm';
import { db } from './db';
import { setting } from './db/schema';
import type { AmbientAfter, SchemeId, ScreenOffAfter, ThemeChoice } from '#lib/types.js';

interface Settings {
	theme: ThemeChoice;
	/** accent color scheme */
	scheme: SchemeId;
	/** scrypt hash of the admin PIN; null until the PIN is chosen */
	pinHash: string | null;
	/** seconds without a touch before the tablets show the ambient screen; 0 = never */
	ambientAfter: AmbientAfter;
	/** seconds without a touch before the tablets turn their screen off; 0 = never */
	screenOffAfter: ScreenOffAfter;
}

const DEFAULTS: Settings = {
	theme: 'system',
	scheme: 'amber',
	pinHash: null,
	ambientAfter: 120,
	screenOffAfter: 600
};

/** Read on every request (theme, scheme); setSetting is the only writer, so it keeps this current. */
const cache = new Map<keyof Settings, unknown>();

export async function getSetting<K extends keyof Settings>(key: K): Promise<Settings[K]> {
	if (cache.has(key)) return cache.get(key) as Settings[K];
	const [row] = await db.select().from(setting).where(eq(setting.key, key));
	const value = row ? (JSON.parse(row.value) as Settings[K]) : DEFAULTS[key];
	cache.set(key, value);
	return value;
}

export async function setSetting<K extends keyof Settings>(key: K, value: Settings[K]) {
	const json = JSON.stringify(value);
	await db
		.insert(setting)
		.values({ key, value: json })
		.onConflictDoUpdate({ target: setting.key, set: { value: json } });
	cache.set(key, value);
}
