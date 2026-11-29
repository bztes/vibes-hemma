<!-- Home screen: the weather now and the next hours. Nothing until the first forecast is there. -->
<script lang="ts">
	import { poll } from '../poll.svelte.js';
	import { Droplet } from '@lucide/svelte';
	import { getWeather } from '#lib/remote/weather.remote.js';
	import { iconFor } from '#lib/icons.js';
	import { homeSize, type IntegrationInfo } from '../types';
	import HomeTile from '#lib/components/dash/HomeTile.svelte';
	import { condition } from './codes';
	import { degrees, placeTime } from './types';

	let { integration, onopen }: { integration: IntegrationInfo; onopen: () => void } = $props();

	const Icon = $derived(iconFor(integration.icon));

	/** The server caches for an hour; this only picks up its new forecasts. */
	const POLL_MS = 15 * 60_000;

	const weather = $derived(getWeather(integration.id));

	poll(() => weather, POLL_MS);

	const w = $derived(weather.current);
	const now = $derived(w && condition(w.current.code, w.current.day));
	const today = $derived(w?.days[0]);
	const next = $derived(w?.hours.slice(1, 6) ?? []);
</script>

{#if w && now}
	<HomeTile size={homeSize(integration)} class="bg-surface">
		<button class="grid w-full gap-3 p-4 text-left" onclick={onopen}>
			<span
				class="flex min-w-0 items-center gap-2 text-sm font-semibold text-muted [&_svg]:size-4 [&_svg]:shrink-0"
			>
				<Icon /><span class="truncate">{w.place.split(',')[0]}</span>
			</span>
			<span class="flex items-center gap-3">
				<now.icon class={['size-14 shrink-0', now.tone]} />
				<span class="grid min-w-0">
					<span class="text-5xl font-semibold tracking-tight tabular-nums">
						{degrees(w.current.temp)}
					</span>
					<span class="truncate text-sm text-muted">{now.label}</span>
				</span>
			</span>
			{#if today}
				<span class="flex flex-wrap gap-x-3 text-sm text-muted tabular-nums">
					<span>H {degrees(today.max)} · L {degrees(today.min)}</span>
					{#if today.rain !== null}
						<span class="flex items-center gap-1"><Droplet class="size-3.5" />{today.rain}%</span>
					{/if}
				</span>
			{/if}
			<span class="grid grid-cols-5 gap-1 border-t border-line pt-3 max-sm:grid-cols-4">
				{#each next as h, i (h.time)}
					{@const c = condition(h.code, h.day)}
					<span class={['grid justify-items-center gap-1 text-xs', i === 4 && 'max-sm:hidden']}>
						<span class="text-muted tabular-nums">{placeTime(w, h.time, { hour: '2-digit' })}</span>
						<c.icon class={['size-5', c.tone]} aria-label={c.label} />
						<span class="font-medium tabular-nums">{degrees(h.temp)}</span>
					</span>
				{/each}
			</span>
		</button>
	</HomeTile>
{/if}
