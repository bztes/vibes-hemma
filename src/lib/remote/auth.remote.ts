import * as v from 'valibot';
import { error, invalid } from '@sveltejs/kit';
import { command, form, query } from '$app/server';
import {
	blockedSeconds,
	checkPin,
	hashPin,
	isUnlocked,
	lock as lockSession,
	requireAdmin,
	unlock as unlockSession
} from '#lib/server/auth.js';
import { getSetting, setSetting } from '#lib/server/settings.js';

const pin = v.pipe(v.string(), v.regex(/^\d{4,8}$/, 'Use 4 to 8 digits'));

/** Whether settings are unlocked on this device, and whether a PIN exists yet. */
export const getAdminState = query(async () => ({
	unlocked: isUnlocked(),
	pinSet: !!(await getSetting('pinHash'))
}));

export const unlock = command(pin, async (value) => {
	if (!(await getSetting('pinHash'))) error(400, 'Choose a PIN first');
	if (!(await checkPin(value))) {
		const wait = blockedSeconds();
		return {
			ok: false,
			message: wait ? `Too many wrong PINs. Try again in ${wait} s.` : 'Wrong PIN'
		};
	}
	await unlockSession();
	void getAdminState().refresh();
	return { ok: true, message: '' };
});

/** First start: the first PIN can be chosen without one. */
export const createPin = command(pin, async (value) => {
	if (await getSetting('pinHash')) error(409, 'A PIN is already set');
	await setSetting('pinHash', await hashPin(value));
	await unlockSession();
	void getAdminState().refresh();
});

export const lock = command(async () => {
	await lockSession();
	void getAdminState().refresh();
});

/** Locks settings on every device, this one included. */
export const lockEverywhere = command(async () => {
	requireAdmin();
	await lockSession(true);
	void getAdminState().refresh();
});

export const changePin = form(
	v.object({ _current: v.string(), _new: pin, _confirm: v.string() }),
	async (data, issue) => {
		requireAdmin();
		if (!(await checkPin(data._current))) invalid(issue._current('Wrong PIN'));
		if (data._new !== data._confirm) invalid(issue._confirm('The PINs do not match'));
		await setSetting('pinHash', await hashPin(data._new));
		// other devices have to enter the new PIN
		await lockSession(true);
		await unlockSession();
		return { success: true };
	}
);
