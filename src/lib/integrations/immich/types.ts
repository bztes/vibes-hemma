export interface PhotoAlbum {
	id: string;
	name: string;
	description?: string;
	assetCount: number;
	/** asset shown as the album's cover */
	thumbnail?: string;
	/** ISO dates of the oldest and newest photo */
	startDate?: string;
	endDate?: string;
	shared: boolean;
	owner?: string;
}

export interface Photo {
	id: string;
	video: boolean;
	/** when it was taken, in local time of the place (ISO without zone) */
	takenAt?: string;
	name?: string;
	/** "h:mm:ss.sss" for videos */
	duration?: string;
	favorite?: boolean;
}

export interface PhotoPage {
	items: Photo[];
	/** page number to ask for next; null at the end */
	next: number | null;
}

/** A photo of the picture frame: an asset of a pinned album. */
export interface FramePhoto {
	id: string;
	/** the pinned album it is in */
	pin: string;
	/** ms; when the dashboard first saw it in the album */
	seenAt: number;
	/** added after the album was pinned */
	news: boolean;
}

export interface Pin {
	id: string;
	album: string;
	name: string;
}

/** What a <Slideshow> hands out for buttons outside of it. */
export interface SlideshowControls {
	next(): void;
	previous(): void;
}

/** Thumbnails and videos go through the dashboard, which adds the API key. */
export const photoUrl = (
	integration: string,
	asset: string,
	kind: 'thumb' | 'preview' | 'video' = 'thumb'
) => `/media/${encodeURIComponent(integration)}/${kind}/${encodeURIComponent(asset)}`;

/** Photos added this recently count as new: the frame shows them first. */
export const FRESH_MS = 3 * 24 * 3600_000;

export const isFresh = (p: FramePhoto, now = Date.now()) => p.news && now - p.seenAt < FRESH_MS;

/** The new photos, newest first: a <Slideshow> shows them before the rest. */
export const freshIds = (photos: FramePhoto[]) =>
	photos
		.filter((p) => isFresh(p))
		.sort((a, b) => b.seenAt - a.seenAt)
		.map((p) => p.id);

/** Immich gives local times without a zone; read them as UTC and format them as UTC. */
const parse = (iso: string) =>
	new Date(iso.endsWith('Z') || /[+-]\d\d:?\d\d$/.test(iso) ? iso : `${iso}Z`);

const fmt = (iso: string, o: Intl.DateTimeFormatOptions) =>
	parse(iso).toLocaleDateString([], { ...o, timeZone: 'UTC' });

/** "12 May 2024" from a local ISO date. */
export const formatDay = (iso?: string) =>
	iso ? fmt(iso, { day: 'numeric', month: 'long', year: 'numeric' }) : '';

/** "May – Aug 2024" or "May 2023 – Aug 2024" for the dates of an album. */
export function formatRange(start?: string, end?: string) {
	if (!start) return '';
	const monthYear = { month: 'short', year: 'numeric' } as const;
	const a = fmt(start, monthYear);
	const b = end ? fmt(end, monthYear) : a;
	if (a === b) return a;
	const sameYear = parse(start).getUTCFullYear() === parse(end!).getUTCFullYear();
	return `${sameYear ? fmt(start, { month: 'short' }) : a} – ${b}`;
}
