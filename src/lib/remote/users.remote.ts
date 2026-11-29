/** User management: admins only, and like every setting only while the PIN is unlocked. */
import * as v from 'valibot';
import { error, invalid } from '@sveltejs/kit';
import { and, asc, count, eq } from 'drizzle-orm';
import { command, form, query } from '$app/server';
import { db } from '#lib/server/db/index.js';
import { session, user } from '#lib/server/db/schema.js';
import { requireAdmin } from '#lib/server/auth.js';
import { hashPassword, requireRoleAdmin } from '#lib/server/login.js';
import { removeTotp, usersWithTotp } from '#lib/server/totp.js';
import { password, username } from '#lib/server/validation.js';

const role = v.picklist(['admin', 'user']);

function guard() {
	const me = requireRoleAdmin();
	requireAdmin();
	return me;
}

export const listUsers = query(async () => {
	guard();
	const [users, withTotp] = await Promise.all([
		db
			.select({ id: user.id, username: user.username, role: user.role, createdAt: user.createdAt })
			.from(user)
			.orderBy(asc(user.createdAt)),
		usersWithTotp()
	]);
	return users.map((u) => ({ ...u, mfa: withTotp.has(u.id) }));
});

export const createUser = form(
	v.object({ username, _password: password, role }),
	async (data, issue) => {
		guard();
		const [exists] = await db.select().from(user).where(eq(user.username, data.username));
		if (exists) invalid(issue.username('Username already taken'));
		await db.insert(user).values({
			username: data.username,
			passwordHash: await hashPassword(data._password),
			role: data.role
		});
		void listUsers().refresh();
		return { created: data.username };
	}
);

async function adminCount() {
	const [row] = await db.select({ n: count() }).from(user).where(eq(user.role, 'admin'));
	return row?.n ?? 0;
}

export const deleteUser = command(v.string(), async (id) => {
	const me = guard();
	if (id === me.id) error(400, 'You cannot delete yourself');
	await db.delete(user).where(eq(user.id, id));
	void listUsers().refresh();
});

export const setRole = command(v.object({ id: v.string(), role }), async (data) => {
	guard();
	const [target] = await db.select().from(user).where(eq(user.id, data.id));
	if (!target) error(404, 'User not found');
	if (target.role === 'admin' && data.role !== 'admin' && (await adminCount()) <= 1) {
		error(400, 'There has to be at least one admin');
	}
	await db.update(user).set({ role: data.role }).where(eq(user.id, data.id));
	void listUsers().refresh();
});

/** Sets a new password and logs the user out everywhere. */
export const resetPassword = command(v.object({ id: v.string(), password }), async (data) => {
	const me = guard();
	if (data.id === me.id) error(400, 'Change your own password under Settings → Account');
	await db
		.update(user)
		.set({ passwordHash: await hashPassword(data.password) })
		.where(eq(user.id, data.id));
	await db.delete(session).where(eq(session.userId, data.id));
});

/** For locked out users: removes their authenticator app and recovery codes. */
export const resetMfa = command(v.string(), async (id) => {
	guard();
	await removeTotp(id);
	await db.delete(session).where(and(eq(session.userId, id), eq(session.stage, 'mfa')));
	void listUsers().refresh();
});
