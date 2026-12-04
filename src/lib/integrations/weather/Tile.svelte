<!-- Home screen: the weather now and today's high and low. -->
<script lang="ts">
	import type { IntegrationInfo } from '../types';
	import HomeTile from '#lib/components/dash/HomeTile.svelte';
	import { liveWeather } from './live.svelte';
	import { degrees } from './types';

	let { integration }: { integration: IntegrationInfo } = $props();

	const live = liveWeather(() => integration.id);
	const w = $derived(live.w);
	const now = $derived(live.now);
	const today = $derived(live.today);
</script>

<HomeTile {integration}>
	{#if w && now}
		<span class="flex items-center gap-2">
			<now.icon class={['size-10 shrink-0 md:size-12', now.tone]} />
			<span class="text-4xl font-semibold tracking-tight tabular-nums md:text-5xl">
				{degrees(w.current.temp)}
			</span>
		</span>
		<span class="truncate text-sm text-muted">
			{now.label}{#if today}&ensp;·&ensp;{degrees(today.max)} / {degrees(today.min)}{/if}
		</span>
	{/if}
</HomeTile>
