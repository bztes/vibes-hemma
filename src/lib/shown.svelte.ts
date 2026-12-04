/**
 * Whether a part of the dashboard is in sight. Apps stay mounted when you leave them, and the home
 * screen stays behind the ambient screen; whatever runs on its own in them (polls, slideshows)
 * asks `isShown()` and waits while out of sight.
 */
import { getContext, setContext } from 'svelte';

const key = Symbol('shown');

/** Call in a component's script: what it holds is in sight while `shown()` (and its parent is). */
export function setShown(shown: () => boolean) {
	const outer = isShown();
	setContext(key, () => outer() && shown());
}

/** Call in a component's script; in sight unless a parent says otherwise. */
export function isShown(): () => boolean {
	return getContext<() => boolean>(key) ?? (() => true);
}
