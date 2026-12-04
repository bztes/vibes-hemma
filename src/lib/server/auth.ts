import { randomBytes, scrypt as _scrypt, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';
import { error } from '@sveltejs/kit';
import { getRequestEvent } from '$app/server';
import { currentDevice, updateAllDevices, updateDevice } from './device';
import { getSetting } from './settings';
import { Throttle } from './throttle';
import { UNLOCK_MINUTES } from '#lib/types.js';

const scrypt = promisify(_scrypt) as (pw: string, salt: Buffer, len: number) => Promise<Buffer>;

const UNLOCK_TTL = UNLOCK_MINUTES * 60_000;

/** scrypt hash of a PIN or password, with its salt. */
export async function hashSecret(secret: string) {
	const salt = randomBytes(16);
	const hash = await scrypt(secret, salt, 64);
	return `scrypt$${salt.toString('hex')}$${hash.toString('hex')}`;
}

export const hashPin = hashSecret;

export async function verifySecret(secret: string, stored: string) {
	const [algo, salt, hash] = stored.split('$');
	if (algo !== 'scrypt' || !salt || !hash) return false;
	const expected = Buffer.from(hash, 'hex');
	const actual = await scrypt(secret, Buffer.from(salt, 'hex'), expected.length);
	return timingSafeEqual(actual, expected);
}

/** 5 wrong PINs in a row block the pad for a minute (single admin: one key). */
const pinThrottle = new Throttle(5, 60_000, 400);

/** Seconds until the PIN pad accepts input again, 0 when it is not blocked. */
export const blockedSeconds = () => Math.ceil(pinThrottle.blockedMs() / 1000);

/** Checks the PIN against the stored hash and counts wrong attempts. */
export async function checkPin(pin: string) {
	const wait = blockedSeconds();
	if (wait) error(429, `Too many wrong PINs. Try again in ${wait} s.`);
	const stored = await getSetting('pinHash');
	const ok = !!stored && (await verifySecret(pin, stored));
	if (ok) pinThrottle.succeed();
	else await pinThrottle.fail();
	return ok;
}

const unlockedUntil = () => getRequestEvent().locals.device?.unlockedUntil?.getTime() ?? 0;

/** True while settings are unlocked with the PIN for the logged-in user on this device. */
export const isUnlocked = () => unlockedUntil() > Date.now();

/** Unlocks settings on this device. */
export async function unlock() {
	await updateDevice(currentDevice(), { unlockedUntil: new Date(Date.now() + UNLOCK_TTL) });
}

/** Every request while unlocked extends the unlock (at most once a minute). */
export async function extendUnlock() {
	if (isUnlocked() && unlockedUntil() - Date.now() < UNLOCK_TTL - 60_000) await unlock();
}

/** Locks settings on this device; `everywhere` also on all other devices. */
export async function lock(everywhere = false) {
	const current = getRequestEvent().locals.device;
	if (everywhere) await updateAllDevices({ unlockedUntil: null });
	else if (current) await updateDevice(current, { unlockedUntil: null });
}

/** Use in every remote function that reads or changes settings. */
export function requireAdmin() {
	if (!isUnlocked()) error(401, 'Settings are locked. Enter the PIN again.');
}
