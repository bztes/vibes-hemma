/**
 * Going to the home screen clears the history: a page cannot delete history entries, so it goes
 * back to the first entry of the dashboard and puts the home screen in its place. Back on the home
 * screen then leads nowhere within Tavla, and the next app starts a new history.
 *
 * `trackHistory` in the dashboard layout counts the entries since the layout was opened and turns
 * every link and `goto` to the home screen into `goHome`. The entries of layers (see
 * layers.svelte.ts) count too: a page's own entry is followed by one per open layer.
 */
import { afterNavigate, beforeNavigate, goto } from '$app/navigation';
import { resolve } from '$app/paths';
import { openLayers } from './layers.svelte';

/** history entries from the first one of the dashboard to the current page's own entry */
let base = 0;
/** the layers open on the page being left: their entries stay behind it */
let leaving = 0;
/** our own replace with the home screen: it adds no entry and must not be turned into goHome */
let replacing = false;
/** waits for the step back to the first entry */
let landed: (() => void) | undefined;
let going = false;

/** Call once while the dashboard layout initialises. */
export function trackHistory() {
	let first = true;

	beforeNavigate((nav) => {
		leaving = openLayers().length;
		if (replacing || (nav.type !== 'link' && nav.type !== 'goto')) return;
		if (nav.to?.url.origin !== location.origin || nav.to.url.pathname !== resolve('/(dash)'))
			return;
		nav.cancel();
		void goHome();
	});

	afterNavigate((nav) => {
		if (first || nav.type === 'enter') {
			// the dashboard opened: this is the first entry
			first = false;
			base = 0;
		} else if (nav.type === 'popstate') {
			// the entry landed on may be one of a layer of that page
			const at = Math.max(0, base + leaving + nav.delta);
			base = Math.max(0, at - openLayers().length);
			landed?.();
			landed = undefined;
		} else if (replacing) {
			replacing = false;
		} else {
			base += leaving + 1;
		}
	});
}

/** Shows the home screen with no history behind it. */
export async function goHome() {
	if (going) return;
	going = true;
	try {
		const steps = base + openLayers().length;
		if (steps > 0) {
			// only layers to close: the step back stays on this page, which is no navigation
			const samePage = base === 0;
			await new Promise<void>((done) => {
				landed = done;
				if (samePage) addEventListener('popstate', () => done(), { once: true });
				history.go(-steps);
				// the step back did not arrive (e.g. the entries are gone): replace where we are
				setTimeout(done, 2000);
			});
			landed = undefined;
		}
		const home = resolve('/(dash)');
		if (location.pathname !== home) {
			replacing = true;
			try {
				await goto(home, { replaceState: true });
			} catch (e) {
				replacing = false;
				throw e;
			}
		}
	} finally {
		going = false;
	}
}
