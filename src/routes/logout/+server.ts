import { redirect } from '@sveltejs/kit';
import { destroyAdminSession } from '#lib/server/auth.js';
import { destroySession } from '#lib/server/login.js';
import type { RequestHandler } from './$types';

/** A plain form post: the full page load drops everything the dashboard had loaded. */
export const POST: RequestHandler = async () => {
	await destroySession();
	// the next user of this device has to enter the PIN again
	await destroyAdminSession();
	redirect(303, '/login');
};
