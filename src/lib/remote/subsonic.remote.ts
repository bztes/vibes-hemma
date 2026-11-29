import * as v from 'valibot';
import { command, query } from '$app/server';
import { subsonicOf } from '#lib/server/integrations/index.js';
import { service } from '#lib/server/integrations/http.js';

const id = v.string();

/** The start page of the music view. */
export const getMusicHome = query(id, async (integration) =>
	service(async () => {
		const s = await subsonicOf(integration);
		const [recent, newest, playlists] = await Promise.all([
			s.albums('recent', 18),
			s.albums('newest', 18),
			s.playlists()
		]);
		return { recent, newest, playlists };
	})
);

/** One page of the whole album library. */
export const getAlbumPage = query(
	v.object({
		integration: id,
		sort: v.picklist(['alphabeticalByName', 'alphabeticalByArtist', 'newest']),
		offset: v.pipe(v.number(), v.integer(), v.minValue(0)),
		size: v.pipe(v.number(), v.integer(), v.minValue(1), v.maxValue(500))
	}),
	async (p) =>
		service(async () => (await subsonicOf(p.integration)).albums(p.sort, p.size, p.offset))
);

export const getArtists = query(id, async (integration) =>
	service(async () => (await subsonicOf(integration)).artists())
);

export const getArtist = query(v.object({ integration: id, artist: id }), async (p) =>
	service(async () => (await subsonicOf(p.integration)).artist(p.artist))
);

export const getAlbum = query(v.object({ integration: id, album: id }), async (p) =>
	service(async () => (await subsonicOf(p.integration)).album(p.album))
);

export const getPlaylist = query(v.object({ integration: id, playlist: id }), async (p) =>
	service(async () => (await subsonicOf(p.integration)).playlist(p.playlist))
);

export const searchMusic = query(
	v.object({ integration: id, query: v.pipe(v.string(), v.trim(), v.maxLength(100)) }),
	async (p) =>
		p.query.length < 2
			? { artists: [], albums: [], songs: [] }
			: service(async () => (await subsonicOf(p.integration)).search(p.query))
);

export const getRandomSongs = command(id, async (integration) =>
	service(async () => (await subsonicOf(integration)).randomSongs(50))
);

/** Tells the server what is playing (now playing) and what was listened to (history). */
export const scrobble = command(
	v.object({ integration: id, song: id, submission: v.boolean() }),
	async (p) => {
		await service(async () => (await subsonicOf(p.integration)).scrobble(p.song, p.submission));
	}
);
