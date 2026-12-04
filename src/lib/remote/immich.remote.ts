import * as v from 'valibot';
import { command, query } from '$app/server';
import { immichOf } from '#lib/server/integrations/index.js';
import { service } from '#lib/server/integrations/http.js';
import {
	frameOf,
	markSeen,
	newsSince,
	pin,
	sync,
	unpin
} from '#lib/server/integrations/immich-pins.js';

const id = v.string();
const page = v.pipe(v.number(), v.integer(), v.minValue(1));

/** Photos per page of the grids. */
const PAGE_SIZE = 120;

export const getPhotoAlbums = query(id, async (integration) =>
	service(async () => (await immichOf(integration)).albums())
);

export const getPhotoAlbum = query(v.object({ integration: id, album: id }), async (p) =>
	service(async () => (await immichOf(p.integration)).album(p.album))
);

export const getAlbumPhotos = query(v.object({ integration: id, album: id, page }), async (p) =>
	service(async () => (await immichOf(p.integration)).albumPage(p.album, p.page, PAGE_SIZE))
);

export const searchPhotos = query(
	v.object({
		integration: id,
		query: v.pipe(v.string(), v.trim(), v.maxLength(200)),
		page
	}),
	async (p) =>
		p.query.length < 2
			? { items: [], next: null }
			: service(async () => (await immichOf(p.integration)).search(p.query, p.page, PAGE_SIZE))
);

/** Every photo and video of an album, newest first; for the viewer and an album's slideshow. */
export const getAlbumAssets = query(v.object({ integration: id, album: id }), async (p) =>
	service(async () => (await immichOf(p.integration)).allAssets(p.album))
);

/** The pinned albums and their photos. Public like the dashboard; pins are shared by all tablets. */
export const getFrame = query(id, (integration) => frameOf(integration));

/** The new photos were looked at: the home tile and the ambient screen stop counting them. */
export const markPhotosSeen = command(id, async (integration) => {
	await markSeen(integration);
	void getFrame(integration).refresh();
});

const pinInput = v.object({ integration: id, album: id });

export const pinAlbum = command(pinInput, async (p) => {
	await service(() => pin(p.integration, p.album));
	void getFrame(p.integration).refresh();
});

export const unpinAlbum = command(pinInput, async (p) => {
	await unpin(p.integration, p.album);
	void getFrame(p.integration).refresh();
});

/**
 * Looks for new photos in the pinned albums. Tablets call it every minute with the cursor of
 * their last call and get what was added since; without a cursor they only get one. With the
 * `seenAt` of their last call, the frame comes along only when it changed.
 */
export const checkPinned = command(
	v.object({ integration: id, since: v.optional(v.number()), seenAt: v.optional(v.number()) }),
	async (p) => {
		await service(() => sync(p.integration));
		const result = await newsSince(p.integration, p.since);
		// another tablet may have looked at the new photos
		if (result.news.length || result.seenAt !== p.seenAt) void getFrame(p.integration).refresh();
		return result;
	}
);
