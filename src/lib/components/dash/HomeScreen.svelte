<!--
	The home screen: clock and the integrations' quick controls,
	all tiles of one grid. Every tile says how wide it wants to be (s, m, l) and is as tall as its
	content; home-grid places them in columns (shortest first) and the screen scrolls when they do
	not fit. Columns keep about the same width on any screen; big screens get more of them.
-->
<script lang="ts">
	import { clock } from '#lib/clock.svelte.js';
	import { Blocks } from '@lucide/svelte';
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import QuickControls from '#lib/integrations/QuickControls.svelte';
	import type { IntegrationInfo } from '#lib/integrations/types.js';
	import Button from '#lib/components/ui/Button.svelte';
	import EmptyState from '#lib/components/ui/EmptyState.svelte';
	import HomeTile from './HomeTile.svelte';
	import { HomeGrid, setHomeGrid } from './home-grid.svelte.js';

	let { integrations }: { integrations: IntegrationInfo[] } = $props();

	const href = (id: string) => resolve('/(dash)/app/[id]', { id });

	const grid = new HomeGrid();
	setHomeGrid(grid);

	let space = $state<HTMLElement>();
	$effect(() => {
		if (!space) return;
		const el = space;
		const observer = new ResizeObserver(() => {
			grid.gap = parseFloat(getComputedStyle(el).columnGap) || 0;
			grid.space = el.clientWidth;
		});
		observer.observe(el);
		return () => observer.disconnect();
	});
</script>

<!-- extra room for the dock, which stays on screen here: bottom on phones, left on tablets -->
<div
	class="absolute inset-0 scrollbar-thin overflow-y-auto px-4 pt-6 pb-24 md:py-8 md:pr-10 md:pl-28"
>
	<!-- measures the space and the gap (the `gap-x-…` is only read, see the effect) -->
	<div bind:this={space} class="gap-x-3 md:gap-x-4">
		<div
			class="relative mx-auto"
			class:invisible={!grid.space}
			style:width="{grid.width}px"
			style:height="{grid.height}px"
		>
			<HomeTile size="m" class="flex flex-col justify-center px-1 py-2">
				<p class="text-6xl font-semibold tracking-tight tabular-nums md:text-8xl">{clock.time}</p>
				<p class="mt-1 truncate text-lg text-muted md:text-xl">{clock.date}</p>
			</HomeTile>

			{#each integrations as i (i.id)}
				<QuickControls integration={i} onopen={() => goto(href(i.id))} />
			{/each}
		</div>
	</div>

	{#if !integrations.length}
		<div class="grid h-80 place-items-center">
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
	{/if}
</div>
