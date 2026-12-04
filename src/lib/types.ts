export type ThemeChoice = 'system' | 'light' | 'dark';

export const THEMES: ThemeChoice[] = ['system', 'light', 'dark'];

/** Accent color schemes; the colors themselves live in `[data-scheme]` in routes/layout.css. */
export const SCHEMES = [
	{ id: 'amber', label: 'Amber' },
	{ id: 'rose', label: 'Rose' },
	{ id: 'pink', label: 'Pink' },
	{ id: 'fuchsia', label: 'Fuchsia' },
	{ id: 'violet', label: 'Violet' },
	{ id: 'blue', label: 'Blue' },
	{ id: 'sky', label: 'Sky' },
	{ id: 'teal', label: 'Teal' },
	{ id: 'green', label: 'Green' },
	{ id: 'lime', label: 'Lime' },
	{ id: 'gold', label: 'Gold' },
	{ id: 'slate', label: 'Slate' }
] as const;

export type SchemeId = (typeof SCHEMES)[number]['id'];

export const SCHEME_IDS = SCHEMES.map<SchemeId>((s) => s.id);

/** How long settings stay unlocked after the last action. */
export const UNLOCK_MINUTES = 15;

/** Choices for showing the ambient screen when nobody touches the tablet, in seconds. */
export const AMBIENT_AFTER = [0, 30, 60, 120, 300, 600] as const;

export type AmbientAfter = (typeof AMBIENT_AFTER)[number];

/** Choices for turning the screen off when nobody touches the tablet, in seconds. */
export const SCREEN_OFF_AFTER = [0, 60, 300, 600, 1800, 3600] as const;

export type ScreenOffAfter = (typeof SCREEN_OFF_AFTER)[number];
