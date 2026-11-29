<!-- Home screen: the song this server plays, with the player buttons. Nothing while it plays nothing. -->
<script lang="ts">
	import { Pause, Play, SkipBack, SkipForward } from '@lucide/svelte';
	import Button from '#lib/components/ui/Button.svelte';
	import HomeTile from '#lib/components/dash/HomeTile.svelte';
	import { homeSize, type IntegrationInfo } from '../types';
	import { player } from './player.svelte';
	import Cover from './Cover.svelte';

	let { integration, onopen }: { integration: IntegrationInfo; onopen: () => void } = $props();

	const song = $derived(player.integration === integration.id ? player.current : undefined);
	const total = $derived(player.duration || song?.duration || 0);
	const fill = $derived(total ? Math.min(100, (player.time / total) * 100) : 0);
</script>

{#if song}
	<!-- cover, song and buttons in one row; the progress runs along the bottom -->
	<HomeTile
		size={homeSize(integration)}
		class="relative flex items-center gap-3 bg-surface p-3 md:gap-4"
	>
		<button
			class="flex min-w-0 flex-1 items-center gap-3 rounded-2xl text-left md:gap-4"
			aria-label="Open {integration.name}"
			onclick={onopen}
		>
			<Cover
				integration={integration.id}
				cover={song.coverArt}
				size={300}
				class="size-20 shrink-0 rounded-2xl md:size-24"
			/>
			<span class="grid min-w-0 gap-0.5">
				<span class="truncate text-xs font-semibold tracking-wider text-muted uppercase">
					{player.playing ? 'Now playing' : 'Paused'}
				</span>
				<span class="truncate text-lg font-semibold md:text-xl">{song.title}</span>
				<span class="truncate text-muted">{song.artist}</span>
			</span>
		</button>

		<div class="flex shrink-0 items-center gap-1">
			<Button variant="ghost" size="icon" aria-label="Previous" onclick={() => player.previous()}>
				<SkipBack />
			</Button>
			<Button
				variant="primary"
				size="icon"
				aria-label={player.playing ? 'Pause' : 'Play'}
				onclick={() => player.toggle()}
			>
				{#if player.playing}<Pause />{:else}<Play />{/if}
			</Button>
			<Button
				variant="ghost"
				size="icon"
				aria-label="Next"
				disabled={player.index >= player.queue.length - 1}
				onclick={() => player.next()}
			>
				<SkipForward />
			</Button>
		</div>

		<span class="absolute inset-x-0 bottom-0 h-1 bg-line" aria-hidden="true">
			<span class="block h-full bg-primary" style:width="{fill}%"></span>
		</span>
	</HomeTile>
{/if}
