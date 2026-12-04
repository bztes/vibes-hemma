import { browser } from '$app/env';
import type { SchemeId, ThemeChoice } from './types';

/**
 * Applies the theme and color scheme of the user on this device to this page. The first paint is handled by the
 * inline script and the `data-scheme` attribute in app.html; this keeps both in sync afterwards
 * and follows the system.
 */
class Theme {
	choice = $state<ThemeChoice>('system');
	scheme = $state<SchemeId>('amber');
	#systemDark = $state(false);

	dark = $derived(this.choice === 'system' ? this.#systemDark : this.choice === 'dark');

	constructor() {
		if (!browser) return;
		this.scheme = (document.documentElement.dataset.scheme as SchemeId) || 'amber';
		const media = matchMedia('(prefers-color-scheme: dark)');
		this.#systemDark = media.matches;
		media.addEventListener('change', (e) => {
			this.#systemDark = e.matches;
			this.#apply();
		});
	}

	use(choice: ThemeChoice) {
		this.choice = choice;
		if (browser) this.#apply();
	}

	useScheme(scheme: SchemeId) {
		this.scheme = scheme;
		if (browser) this.#apply();
	}

	#apply() {
		const root = document.documentElement;
		root.classList.toggle('dark', this.dark);
		root.dataset.scheme = this.scheme;
		// the browser bar takes the app background of the current scheme
		document
			.querySelector('meta[name="theme-color"]')
			?.setAttribute('content', getComputedStyle(root).backgroundColor);
	}
}

export const theme = new Theme();
