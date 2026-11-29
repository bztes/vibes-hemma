<!--
	The home screen: clock and the integrations' quick controls,
	all tiles of one grid. Every tile says how wide it wants to be (s, m, l) and is as tall as its
	content; the grid packs them densely and the screen scrolls when they do not fit. The grid has
	as many columns as fit at COL_MIN wide, so the tiles keep about their size on any screen and big
	screens get more of them side by side.
-->
<script lang="ts">
	import { Blocks } from '@lucide/svelte';
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import QuickControls from '#lib/integrations/QuickControls.svelte';
	import type { IntegrationInfo } from '#lib/integrations/types.js';
	import Button from '#lib/components/ui/Button.svelte';
	import EmptyState from '#lib/components/ui/EmptyState.svelte';
	import HomeTile from './HomeTile.svelte';
	import { setHomeGrid } from './home-grid.js';

	let { integrations }: { integrations: IntegrationInfo[] } = $props();

	let now = $state(new Date());
	$effect(() => {
		const id = setInterval(() => (now = new Date()), 5_000);
		return () => clearInterval(id);
	});

	const time = $derived(now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
	const date = $derived(
		now.toLocaleDateString([], { weekday: 'long', day: 'numeric', month: 'long' })
	);

	const href = (id: string) => resolve('/(dash)/app/[id]', { id });

	/** Narrowest a column (an s tile) may get; m is two columns, l four. */
	const COL_MIN = 140;
	/** Most columns, reached at about 2560 px wide (m is then 12.5 %). */
	const MAX_COLS = 16;

	let grid = $state<HTMLElement>();
	let width = $state(0);
	/** the grid's column gap, it changes with the screen width */
	let gap = $state(16);

	$effect(() => {
		if (!grid) return;
		const el = grid;
		const observer = new ResizeObserver(() => {
			gap = parseFloat(getComputedStyle(el).columnGap) || 0;
			width = el.clientWidth;
		});
		observer.observe(el);
		return () => observer.disconnect();
	});

	// an even number, so two m tiles or half an l tile always fill a row
	const cols = $derived(
		Math.min(MAX_COLS, Math.max(2, 2 * Math.floor((width + gap) / (COL_MIN + gap) / 2)))
	);

	setHomeGrid({
		get cols() {
			return cols;
		},
		get gap() {
			return gap;
		}
	});
</script>

<div class="absolute inset-0 scrollbar-thin overflow-y-auto px-4 py-6 md:px-10 md:py-8">
	<!-- masonry: 4px rows, each tile spans its own height (see HomeTile, also for switching to
		native `grid-template-rows: masonry` later); scrolls when they do not fit -->
	<div
		bind:this={grid}
		class="grid grid-flow-row-dense auto-rows-[4px] gap-x-3 md:gap-x-4"
		style:grid-template-columns="repeat({cols}, minmax(0, 1fr))"
	>
		<HomeTile size="m" class="flex flex-col justify-center px-1 py-2">
			<p class="text-6xl font-semibold tracking-tight tabular-nums md:text-8xl">{time}</p>
			<p class="mt-1 truncate text-lg text-muted md:text-xl">{date}</p>
		</HomeTile>

		{#each integrations as i (i.id)}
			<QuickControls integration={i} onopen={() => goto(href(i.id))} />
		{:else}
			<div class="col-span-full row-span-[80] grid place-items-center">
				<EmptyState
					icon={Blocks}
					title="Nothing connected yet"
					description="Connect your smart home hub or music server in the settings."
				>
					<Button variant="primary" href={resolve('/(dash)/settings/integrations')}>
						Add an integration
					</Button>
				</EmptyState>
			</div>
		{/each}
	</div>
</div>
