<!-- What Immich needs on every screen: the news watchers and the picture frame. Lives in the layout. -->
<script lang="ts">
	import { RotateCw, X } from '@lucide/svelte';
	import Button from '#lib/components/ui/Button.svelte';
	import EmptyState from '#lib/components/ui/EmptyState.svelte';
	import { errorMessage } from '#lib/notifications.svelte.js';
	import type { IntegrationInfo } from '../types';
	import { frame } from './frame.svelte';
	import Frame from './Frame.svelte';
	import Watcher from './Watcher.svelte';

	/** the Immich integrations */
	let { integrations: immich }: { integrations: IntegrationInfo[] } = $props();

	// the integration was removed while its frame was open
	$effect(() => {
		if (frame.current && !immich.some((i) => i.id === frame.current?.integration.id)) frame.close();
	});
</script>

{#each immich as i (i.id)}
	<Watcher integration={i} />
{/each}

{#if frame.current}
	{#key frame.current}
		<svelte:boundary>
			<Frame request={frame.current} />

			{#snippet pending()}
				<div class="fixed inset-0 z-[45] bg-black"></div>
			{/snippet}

			{#snippet failed(error, reset)}
				<div class="fixed inset-0 z-[45] grid place-items-center bg-bg">
					<EmptyState title="Could not load the photos" description={errorMessage(error)}>
						<div class="flex gap-2">
							<Button onclick={reset}><RotateCw />Try again</Button>
							<Button variant="ghost" onclick={() => frame.close()}><X />Close</Button>
						</div>
					</EmptyState>
				</div>
			{/snippet}
		</svelte:boundary>
	{/key}
{/if}
