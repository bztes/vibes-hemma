import { createHash, randomBytes, scrypt as _scrypt, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';
import { error } from '@sveltejs/kit';
import { eq, lt } from 'drizzle-orm';
import { getRequestEvent } from '$app/server';
import { db } from './db';
import { adminSession } from './db/schema';
import { getSetting } from './settings';
import { Throttle } from './throttle';
import { UNLOCK_MINUTES } from '#lib/types.js';

const scrypt = promisify(_scrypt) as (pw: string, salt: Buffer, len: number) => Promise<Buffer>;

export const ADMIN_COOKIE = 'tavla_admin';
const SESSION_TTL = UNLOCK_MINUTES * 60_000;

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

export const hashToken = (token: string) => createHash('sha256').update(token).digest('hex');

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

export async function createAdminSession() {
	await db.delete(adminSession).where(lt(adminSession.expiresAt, new Date()));
	const token = randomBytes(32).toString('base64url');
	const expiresAt = new Date(Date.now() + SESSION_TTL);
	await db.insert(adminSession).values({ id: hashToken(token), expiresAt });
	const { cookies, url, locals } = getRequestEvent();
	cookies.set(ADMIN_COOKIE, token, {
		path: '/',
		httpOnly: true,
		sameSite: 'lax',
		secure: url.protocol === 'https:'
	});
	locals.admin = true;
}

/** True while the cookie belongs to an unexpired session; checks extend it (at most once a minute). */
export async function validateAdminSession(token: string) {
	const id = hashToken(token);
	const [row] = await db.select().from(adminSession).where(eq(adminSession.id, id));
	if (!row) return false;
	if (row.expiresAt.getTime() < Date.now()) {
		await db.delete(adminSession).where(eq(adminSession.id, id));
		return false;
	}
	if (row.expiresAt.getTime() - Date.now() < SESSION_TTL - 60_000)
		await db
			.update(adminSession)
			.set({ expiresAt: new Date(Date.now() + SESSION_TTL) })
			.where(eq(adminSession.id, id));
	return true;
}

/** Logs out this device; `everywhere` also ends the sessions on all other devices. */
export async function destroyAdminSession(everywhere = false) {
	const { cookies, locals } = getRequestEvent();
	const token = cookies.get(ADMIN_COOKIE);
	if (everywhere) await db.delete(adminSession);
	else if (token) await db.delete(adminSession).where(eq(adminSession.id, hashToken(token)));
	cookies.delete(ADMIN_COOKIE, { path: '/' });
	locals.admin = false;
}

/** Use in every remote function that reads or changes settings. */
export function requireAdmin() {
	if (!getRequestEvent().locals.admin) error(401, 'Settings are locked. Enter the PIN again.');
}
