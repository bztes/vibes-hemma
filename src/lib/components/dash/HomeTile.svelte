<!--
	A tile of the home screen: one integration, all tiles the same size. Icon and name at the top,
	the integration's live glance (children) at the bottom; the whole tile opens the integration.
	With a background (e.g. photos or a cover) the text turns white over a dark gradient.
-->
<script lang="ts">
	import type { Snippet } from 'svelte';
	import { resolve } from '$app/paths';
	import { iconFor } from '#lib/icons.js';
	import { tile } from '#lib/components/ui/tile.js';
	import type { IntegrationInfo } from '#lib/integrations/types.js';

	interface Props {
		integration: IntegrationInfo;
		/** fills the tile behind the text */
		background?: Snippet;
		/** top right, e.g. a "3 new" badge */
		badge?: Snippet;
		/** the glance: a line or two of what is going on right now */
		children?: Snippet;
	}

	let { integration, background, badge, children }: Props = $props();

	const Icon = $derived(iconFor(integration.icon));
</script>

<a
	href={resolve('/(dash)/app/[id]', { id: integration.id })}
	class={tile({ tone: background ? 'media' : 'surface', class: 'aspect-square' })}
>
	{#if background}
		<!-- clip-path: animated layers (the slideshow's fades, its blur) escape the rounded overflow clip -->
		<span class="absolute inset-0 [clip-path:inset(0_round_var(--radius-2xl))]">
			{@render background()}
		</span>
		<span
			class="absolute inset-0 bg-linear-to-b from-black/50 via-transparent to-black/70"
			aria-hidden="true"
		></span>
	{/if}

	<span
		class={[
			'relative flex min-w-0 items-center gap-2 text-sm font-semibold [&_svg]:size-4 [&_svg]:shrink-0',
			background ? 'text-white/90 drop-shadow' : 'text-muted'
		]}
	>
		<Icon /><span class="truncate">{integration.name}</span>
		{#if badge}<span class="ml-auto shrink-0">{@render badge()}</span>{/if}
	</span>

	<span class={['relative mt-auto grid min-w-0 gap-0.5', background && 'drop-shadow']}>
		{@render children?.()}
	</span>
</a>
