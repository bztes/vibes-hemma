<!-- Ambient screen: the weather now, white on the photo. Nothing until the first forecast is there. -->
<script lang="ts">
	import AmbientTap from '#lib/components/dash/AmbientTap.svelte';
	import type { IntegrationInfo } from '../types';
	import { liveWeather } from './live.svelte';
	import { degrees } from './types';

	let { integration }: { integration: IntegrationInfo } = $props();

	const live = liveWeather(() => integration.id);
	const w = $derived(live.w);
	const now = $derived(live.now);
	const today = $derived(live.today);
</script>

{#if w && now}
	<AmbientTap {integration} class="flex items-center gap-3">
		<now.icon class="size-10 shrink-0 md:size-12" />
		<div class="grid text-right">
			<span class="text-4xl font-semibold tabular-nums md:text-5xl">{degrees(w.current.temp)}</span>
			<span class="text-sm text-white/80 tabular-nums">
				{now.label}{#if today}&ensp;·&ensp;{degrees(today.max)} / {degrees(today.min)}{/if}
			</span>
		</div>
	</AmbientTap>
{/if}
