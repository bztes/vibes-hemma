/**
 * Refreshes a query every `ms` while the page is visible. Call it in a component's script;
 * it follows `query()` when the query changes and stops with the component.
 */
export function poll(query: () => { refresh(): Promise<unknown> }, ms: number) {
	$effect(() => {
		const q = query();
		const id = setInterval(() => {
			if (document.visibilityState === 'visible') q.refresh().catch(() => {});
		}, ms);
		return () => clearInterval(id);
	});
}
