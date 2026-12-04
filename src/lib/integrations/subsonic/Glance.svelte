<!-- Ambient screen: the song playing, white on the photo. Nothing while nothing plays. -->
<script lang="ts">
	import AmbientTap from '#lib/components/dash/AmbientTap.svelte';
	import type { IntegrationInfo } from '../types';
	import { player } from './player.svelte';
	import Cover from './Cover.svelte';

	let { integration }: { integration: IntegrationInfo } = $props();

	const song = $derived(
		player.integration === integration.id && player.playing ? player.current : undefined
	);
</script>

{#if song}
	<AmbientTap {integration} class="flex max-w-80 items-center gap-3">
		<div class="grid min-w-0 text-right">
			<span class="truncate font-semibold">{song.title}</span>
			<span class="truncate text-sm text-white/80">{song.artist}</span>
		</div>
		<Cover
			integration={integration.id}
			cover={song.coverArt}
			size={150}
			class="size-12 shrink-0 rounded-xl shadow-lg"
		/>
	</AmbientTap>
{/if}
