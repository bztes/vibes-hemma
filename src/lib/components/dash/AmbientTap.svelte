<!--
	A glance on the ambient screen as something to tap: it closes the ambient screen and opens the
	integration, or runs `onclick` instead.
-->
<script lang="ts">
	import type { Snippet } from 'svelte';
	import type { ClassValue } from 'svelte/elements';
	import { resolve } from '$app/paths';
	import { ambient } from '#lib/ambient.svelte.js';
	import type { IntegrationInfo } from '#lib/integrations/types.js';

	interface Props {
		integration: IntegrationInfo;
		/** instead of opening the integration */
		onclick?: () => void;
		class?: ClassValue;
		children: Snippet;
	}

	let { integration, onclick, class: cls, children }: Props = $props();

	const style = $derived([
		'pointer-events-auto -m-3 cursor-none rounded-2xl p-3 text-right transition-colors active:bg-white/10',
		cls
	]);
</script>

{#if onclick}
	<button
		class={style}
		onclick={() => {
			ambient.close();
			onclick();
		}}
	>
		{@render children()}
	</button>
{:else}
	<a
		href={resolve('/(dash)/app/[id]', { id: integration.id })}
		class={style}
		onclick={() => ambient.close()}
	>
		{@render children()}
	</a>
{/if}
