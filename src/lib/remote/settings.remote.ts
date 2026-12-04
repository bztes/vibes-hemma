import * as v from 'valibot';
import { command, query } from '$app/server';
import { apkInfo } from '#lib/server/android.js';
import { requireAdmin } from '#lib/server/auth.js';
import { qrSvg } from '#lib/server/totp.js';
import { getSetting, setSetting } from '#lib/server/settings.js';
import { AMBIENT_AFTER, SCHEME_IDS, SCREEN_OFF_AFTER, THEMES } from '#lib/types.js';

/** Theme for every tablet. Public: needed before anyone unlocks settings. */
export const getTheme = query(async () => getSetting('theme'));

export const setTheme = command(v.picklist(THEMES), async (theme) => {
	requireAdmin();
	await setSetting('theme', theme);
	void getTheme().refresh();
});

/** Color scheme for every tablet. Public, like the theme. */
export const getScheme = query(async () => getSetting('scheme'));

export const setScheme = command(v.picklist(SCHEME_IDS), async (scheme) => {
	requireAdmin();
	await setSetting('scheme', scheme);
	void getScheme().refresh();
});

/** Seconds without a touch before a tablet shows the ambient screen; 0 = never. Public. */
export const getAmbientAfter = query(async () => getSetting('ambientAfter'));

export const setAmbientAfter = command(v.picklist(AMBIENT_AFTER), async (seconds) => {
	requireAdmin();
	await setSetting('ambientAfter', seconds);
	void getAmbientAfter().refresh();
});

/** Seconds without a touch before a tablet turns its screen off; 0 = never. Public. */
export const getScreenOffAfter = query(async () => getSetting('screenOffAfter'));

export const setScreenOffAfter = command(v.picklist(SCREEN_OFF_AFTER), async (seconds) => {
	requireAdmin();
	await setSetting('screenOffAfter', seconds);
	void getScreenOffAfter().refresh();
});

/**
 * Download link and QR code of the Android app, or null if this build has none.
 * Takes the page's origin: queries may not read `event.url`.
 */
export const getApkDownload = query(v.pipe(v.string(), v.url()), async (origin) => {
	if (!(await apkInfo())) return null;
	const url = new URL('/tavla.apk', origin).href;
	return { url, qr: qrSvg(url) };
});

/** versionCode of the Android app this server offers, or null if this build has none. Public. */
export const getApkVersion = query(async () => (await apkInfo())?.versionCode ?? null);
