import { index, integer, sqliteTable, text } from 'drizzle-orm/sqlite-core';

const id = () =>
	text('id')
		.primaryKey()
		.$defaultFn(() => crypto.randomUUID());

const createdAt = () =>
	integer('created_at', { mode: 'timestamp_ms' })
		.notNull()
		.$defaultFn(() => new Date());

/** A connected service (Vibes Materia hub, Subsonic server …) shown as a view in the dock. */
export const integration = sqliteTable('integration', {
	id: id(),
	/** key of `INTEGRATIONS` in `#lib/integrations/types.ts` */
	provider: text('provider').notNull(),
	name: text('name').notNull(),
	/** key of an icon in `#lib/icons.ts` */
	icon: text('icon').notNull().default('globe'),
	/** position in the dock, ascending */
	sort: integer('sort').notNull().default(0),
	/** connection settings of the provider, secrets included: never sent to the browser */
	config: text('config', { mode: 'json' }).$type<Record<string, string>>().notNull(),
	/**
	 * Whatever the provider keeps between requests (pinned albums …), shape up to it: see
	 * `#lib/server/integrations/state.ts`. Never sent to the browser as is.
	 */
	state: text('state', { mode: 'json' }).$type<Record<string, unknown>>().notNull().default({}),
	createdAt: createdAt()
});

/** Key/value settings (admin PIN hash, theme, …). Values are JSON. */
export const setting = sqliteTable('setting', {
	key: text('key').primaryKey(),
	value: text('value').notNull()
});

/** Unlocked admin sessions. `id` is the sha256 of the cookie token. */
export const adminSession = sqliteTable('admin_session', {
	id: text('id').primaryKey(),
	expiresAt: integer('expires_at', { mode: 'timestamp_ms' }).notNull()
});

/** A login for the dashboard. Admins manage users; settings still need the admin PIN. */
export const user = sqliteTable('user', {
	id: id(),
	/** lower case */
	username: text('username').notNull().unique(),
	/** scrypt hash, see `hashSecret` */
	passwordHash: text('password_hash').notNull(),
	role: text('role', { enum: ['admin', 'user'] })
		.notNull()
		.default('user'),
	createdAt: createdAt()
});

/** Logins. `id` is the sha256 of the cookie token. */
export const session = sqliteTable(
	'session',
	{
		id: text('id').primaryKey(),
		userId: text('user_id')
			.notNull()
			.references(() => user.id, { onDelete: 'cascade' }),
		expiresAt: integer('expires_at', { mode: 'timestamp_ms' }).notNull(),
		/** 'mfa' = password ok, second factor still missing */
		stage: text('stage', { enum: ['full', 'mfa'] })
			.notNull()
			.default('full'),
		/** wrong second-factor codes entered in this (pending) session */
		mfaFailures: integer('mfa_failures').notNull().default(0)
	},
	(t) => [index('session_user').on(t.userId)]
);

export type TotpData = { secret: string; lastStep: number };
/** sha256 of a one-time recovery code */
export type RecoveryData = { hash: string };

/** Login credentials besides the password (TOTP, recovery codes). */
export const credential = sqliteTable(
	'credential',
	{
		id: id(),
		userId: text('user_id')
			.notNull()
			.references(() => user.id, { onDelete: 'cascade' }),
		/** totp_pending = setup started but not confirmed with a code yet */
		type: text('type', { enum: ['totp', 'totp_pending', 'recovery'] }).notNull(),
		data: text('data', { mode: 'json' }).$type<TotpData | RecoveryData>().notNull(),
		createdAt: createdAt(),
		lastUsedAt: integer('last_used_at', { mode: 'timestamp_ms' })
	},
	(t) => [index('credential_user_type').on(t.userId, t.type)]
);
