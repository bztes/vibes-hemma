<!-- The weather of one place: now, the next 24 hours and 7 days. -->
<script lang="ts">
	import { poll } from '../poll.svelte.js';
	import {
		CloudOff,
		Droplet,
		Droplets,
		RotateCw,
		Sun,
		Sunrise,
		Sunset,
		Thermometer,
		Wind
	} from '@lucide/svelte';
	import { getWeather } from '#lib/remote/weather.remote.js';
	import Button from '#lib/components/ui/Button.svelte';
	import EmptyState from '#lib/components/ui/EmptyState.svelte';
	import { errorMessage } from '#lib/notifications.svelte.js';
	import type { IntegrationInfo } from '../types';
	import { condition } from './codes';
	import { degrees, hourLabel, placeTime, unitLabels } from './types';

	let { integration }: { integration: IntegrationInfo } = $props();

	/** The server caches for an hour; this only picks up its new forecasts. */
	const POLL_MS = 15 * 60_000;

	const weather = $derived(getWeather(integration.id));

	poll(() => weather, POLL_MS);

	const w = $derived(weather.current);
	const now = $derived(w && condition(w.current.code, w.current.day));
	const today = $derived(w?.days[0]);
	const units = $derived(w && unitLabels(w.units));

	/** the week's range, so each day's bar sits where its temperatures are */
	const low = $derived(Math.min(...(w?.days.map((d) => d.min) ?? [0])));
	const high = $derived(Math.max(...(w?.days.map((d) => d.max) ?? [1])));
	const pos = (t: number) => ((t - low) / Math.max(1, high - low)) * 100;

	const dayLabel = (date: number, i: number) =>
		i === 0 ? 'Today' : placeTime(w!, date, { weekday: 'short' });
</script>

{#if weather.error && !w}
	<div class="grid size-full place-items-center">
		<EmptyState
			icon={CloudOff}
			title="Could not load the weather"
			description={errorMessage(weather.error)}
		>
			<Button onclick={() => weather.refresh()}><RotateCw />Try again</Button>
		</EmptyState>
	</div>
{:else if !w || !now || !units}
	<div class="grid size-full place-items-center text-sm text-muted">Loading the weather…</div>
{:else}
	<div class="size-full scrollbar-thin overflow-y-auto">
		<div class="mx-auto grid max-w-5xl gap-6 px-4 pt-6 pb-10 md:px-10 md:pt-10">
			<header class="grid gap-1">
				<h1 class="text-3xl font-bold tracking-tight">{w.place.split(',')[0]}</h1>
				<p class="text-sm text-muted">
					{w.place.split(',').slice(1).join(',').trim()}
					{#if w.place.includes(',')}·{/if}
					updated {hourLabel(w, w.fetchedAt)}
				</p>
			</header>

			<section
				class="grid gap-6 rounded-3xl bg-surface p-6 md:grid-cols-[auto_1fr] md:items-center"
			>
				<div class="flex items-center gap-5">
					<now.icon class={['size-24 shrink-0 md:size-32', now.tone]} />
					<div class="grid">
						<span class="text-7xl font-semibold tracking-tight tabular-nums md:text-8xl">
							{degrees(w.current.temp)}
						</span>
						<span class="text-lg text-muted">{now.label}</span>
					</div>
				</div>
				<dl class="grid grid-cols-2 gap-3 text-sm sm:grid-cols-3 md:justify-self-end">
					{@render stat(Thermometer, 'Feels like', degrees(w.current.feels))}
					{#if today}
						{@render stat(
							Thermometer,
							'High · low',
							`${degrees(today.max)} · ${degrees(today.min)}`
						)}
						{#if today.rain !== null}
							{@render stat(Droplet, 'Chance of rain', `${today.rain}%`)}
						{/if}
					{/if}
					{@render stat(Wind, 'Wind', `${Math.round(w.current.wind)} ${units.wind}`)}
					{@render stat(Droplets, 'Humidity', `${w.current.humidity}%`)}
					{#if today?.uv != null}
						{@render stat(Sun, 'UV index', String(Math.round(today.uv)))}
					{/if}
					{#if today}
						{@render stat(Sunrise, 'Sunrise', hourLabel(w, today.sunrise))}
						{@render stat(Sunset, 'Sunset', hourLabel(w, today.sunset))}
					{/if}
				</dl>
			</section>

			<section class="grid gap-3">
				<h2 class="text-lg font-semibold">Next 24 hours</h2>
				<div class="scrollbar-thin overflow-x-auto rounded-3xl bg-surface">
					<ol class="flex w-max gap-1 p-3">
						{#each w.hours as h, i (h.time)}
							{@const c = condition(h.code, h.day)}
							<li class="grid w-16 justify-items-center gap-2 rounded-2xl py-3 text-sm">
								<span class="text-muted tabular-nums">
									{i === 0 ? 'Now' : placeTime(w, h.time, { hour: '2-digit' })}
								</span>
								<c.icon class={['size-7', c.tone]} aria-label={c.label} />
								<span class="font-semibold tabular-nums">{degrees(h.temp)}</span>
								<span
									class={[
										'flex items-center gap-0.5 text-xs tabular-nums',
										h.rain && h.rain >= 30 ? 'text-sky-500' : 'text-muted'
									]}
								>
									<Droplet class="size-3" />{h.rain ?? '–'}%
								</span>
							</li>
						{/each}
					</ol>
				</div>
			</section>

			<section class="grid gap-3">
				<h2 class="text-lg font-semibold">7 days</h2>
				<ol class="divide-y divide-line rounded-3xl bg-surface px-5">
					{#each w.days as d, i (d.date)}
						{@const c = condition(d.code)}
						<li
							class="grid grid-cols-[3.5rem_2rem_3.5rem_1fr] items-center gap-3 py-3 sm:grid-cols-[5rem_2rem_4rem_1fr]"
						>
							<span class="font-medium">{dayLabel(d.date, i)}</span>
							<c.icon class={['size-7', c.tone]} aria-label={c.label} />
							<span
								class={[
									'flex items-center gap-0.5 text-xs tabular-nums',
									d.rain && d.rain >= 30 ? 'text-sky-500' : 'text-muted'
								]}
							>
								{#if d.rain !== null}<Droplet class="size-3" />{d.rain}%{/if}
							</span>
							<span class="flex items-center gap-3 tabular-nums">
								<span class="w-9 text-right text-muted">{degrees(d.min)}</span>
								<span class="relative h-1.5 flex-1 rounded-full bg-raised">
									<span
										class="absolute inset-y-0 rounded-full bg-linear-to-r from-sky-400 to-amber-400"
										style:left="{pos(d.min)}%"
										style:right="{100 - pos(d.max)}%"
									></span>
								</span>
								<span class="w-9 font-semibold">{degrees(d.max)}</span>
							</span>
						</li>
					{/each}
				</ol>
			</section>

			<p class="text-xs text-muted">
				Weather data by Open-Meteo.com (CC BY 4.0) · temperatures in {units.temp}
			</p>
		</div>
	</div>
{/if}

{#snippet stat(icon: typeof Sun, label: string, value: string)}
	{@const StatIcon = icon}
	<div class="flex items-center gap-2.5 rounded-2xl bg-raised px-3 py-2.5">
		<StatIcon class="size-4 shrink-0 text-muted" />
		<div class="grid min-w-0">
			<dt class="truncate text-xs text-muted">{label}</dt>
			<dd class="font-semibold tabular-nums">{value}</dd>
		</div>
	</div>
{/snippet}
