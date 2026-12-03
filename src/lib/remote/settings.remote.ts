import * as v from 'valibot';
import { command, query } from '$app/server';
import { requireAdmin } from '#lib/server/auth.js';
import { getSetting, setSetting } from '#lib/server/settings.js';
import { HOME_AFTER, SCHEME_IDS, SCREEN_OFF_AFTER, THEMES } from '#lib/types.js';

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

/** Seconds without a touch before a tablet shows the home screen again; 0 = never. Public. */
export const getHomeAfter = query(async () => getSetting('homeAfter'));

export const setHomeAfter = command(v.picklist(HOME_AFTER), async (seconds) => {
	requireAdmin();
	await setSetting('homeAfter', seconds);
	void getHomeAfter().refresh();
});

/** Seconds without a touch before a tablet turns its screen off; 0 = never. Public. */
export const getScreenOffAfter = query(async () => getSetting('screenOffAfter'));

export const setScreenOffAfter = command(v.picklist(SCREEN_OFF_AFTER), async (seconds) => {
	requireAdmin();
	await setSetting('screenOffAfter', seconds);
	void getScreenOffAfter().refresh();
});
