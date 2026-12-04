// Download of the Android app. Unauthenticated (see hooks.server.ts), so a new tablet can install it before logging in.
import { createReadStream } from 'node:fs';
import { Readable } from 'node:stream';
import { error } from '@sveltejs/kit';
import { apkInfo } from '#lib/server/android.js';
import type { RequestHandler } from './$types';

export const GET: RequestHandler = async () => {
	const info = await apkInfo();
	if (!info) error(404, 'The Android app is not part of this build');
	return new Response(Readable.toWeb(createReadStream(info.path)) as ReadableStream, {
		headers: {
			'content-type': 'application/vnd.android.package-archive',
			'content-length': String(info.size),
			'content-disposition': 'attachment; filename="tavla.apk"',
			'last-modified': info.mtime.toUTCString(),
			'cache-control': 'no-cache'
		}
	});
};
