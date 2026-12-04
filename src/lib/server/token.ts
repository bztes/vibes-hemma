/** Random cookie tokens; only their sha256 is stored. */
import { createHash, randomBytes } from 'node:crypto';
import { getRequestEvent } from '$app/server';

export const newToken = () => randomBytes(32).toString('base64url');

export const hashToken = (token: string) => createHash('sha256').update(token).digest('hex');

/** Sets an http-only cookie that carries a token (login session, device). */
export function setTokenCookie(
	name: string,
	token: string,
	options: { expires?: Date; maxAge?: number }
) {
	const { cookies, url } = getRequestEvent();
	cookies.set(name, token, {
		path: '/',
		httpOnly: true,
		sameSite: 'lax',
		secure: url.protocol === 'https:',
		...options
	});
}
