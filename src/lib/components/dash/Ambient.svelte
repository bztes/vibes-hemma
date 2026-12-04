<!--
	The ambient screen, over everything but the picture frame and the black screen: a background
	from the first integration that offers one (the pinned photos of Immich), the clock, and the
	glances of the integrations. A tap on a glance opens its integration; a tap elsewhere or a key
	closes it, onto the home screen (the layout puts it behind the ambient screen a few seconds
	after it opened).
-->
<script lang="ts">
	import { fade } from 'svelte/transition';
	import { resolve } from '$app/paths';
	import { clock } from '#lib/clock.svelte.js';
	import { ambient } from '#lib/ambient.svelte.js';
	import { screen } from '#lib/screen.svelte.js';
	import { partsOf } from '#lib/integrations/registry.js';
	import type { IntegrationInfo } from '#lib/integrations/types.js';

	let { integrations }: { integrations: IntegrationInfo[] } = $props();

	const background = $derived(
		integrations
			.map((integration) => ({ integration, Ambient: partsOf(integration.type)?.Ambient }))
			.find((b) => b.Ambient)
	);
	const glances = $derived(
		integrations.flatMap((integration) => {
			const Glance = partsOf(integration.type)?.Glance;
			return Glance ? [{ integration, Glance }] : [];
		})
	);
</script>

<svelte:window
	onkeydown={() => {
		// while the screen is off, the key only turns it on (<ScreenOff>)
		if (ambient.open && !screen.off) ambient.close();
	}}
/>

{#if ambient.open}
	<div
		class="fixed inset-0 z-[44] bg-black text-white select-none"
		transition:fade={{ duration: 600 }}
	>
		{#if background?.Ambient}
			<svelte:boundary>
				<background.Ambient integration={background.integration} />
				{#snippet failed()}{/snippet}
			</svelte:boundary>
		{/if}

		<button
			class="absolute inset-0 cursor-none"
			aria-label="Back to the home screen"
			onclick={() => ambient.close()}
		></button>

		<div
			class="pointer-events-none absolute inset-x-0 bottom-0 flex items-end justify-between gap-6 bg-linear-to-t from-black/70 via-black/30 to-transparent p-8 pt-40 md:p-12 md:pt-48"
		>
			<div class="min-w-0 drop-shadow-lg">
				<p class="text-7xl font-semibold tracking-tight tabular-nums md:text-9xl">{clock.time}</p>
				<p class="mt-1 text-xl text-white/85 md:text-2xl">{clock.date}</p>
			</div>
			<div class="flex shrink-0 flex-col items-end gap-4 drop-shadow-lg">
				{#each glances as { integration, Glance } (integration.id)}
					<!-- empty:hidden: no link while the glance shows nothing -->
					<a
						href={resolve('/(dash)/app/[id]', { id: integration.id })}
						class="pointer-events-auto -m-3 cursor-none rounded-2xl p-3 transition-colors empty:hidden active:bg-white/10"
						onclick={() => ambient.close()}
					>
						<svelte:boundary><Glance {integration} />{#snippet failed()}{/snippet}</svelte:boundary>
					</a>
				{/each}
			</div>
		</div>
	</div>
{/if}
