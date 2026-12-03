import { screen } from '#lib/screen.svelte.js';

/**
 * Refreshes a query every `ms` while the page is visible and the screen is on. Call it in a
 * component's script; it follows `query()` when the query changes and stops with the component.
 * When the screen turns on again, it refreshes at once, so nobody sees stale data.
 */
export function poll(query: () => { refresh(): Promise<unknown> }, ms: number) {
	let slept = false;

	$effect(() => {
		const q = query();
		if (screen.off) {
			slept = true;
			return;
		}
		const refresh = () => {
			if (document.visibilityState === 'visible') q.refresh().catch(() => {});
		};
		if (slept) {
			slept = false;
			refresh();
		}
		const id = setInterval(refresh, ms);
		return () => clearInterval(id);
	});
}
