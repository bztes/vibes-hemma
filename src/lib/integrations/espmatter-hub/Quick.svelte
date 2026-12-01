<!-- Home screen: the hub's scenes as one-tap buttons. Nothing when the hub has none or is unreachable. -->
<script lang="ts">
	import { poll } from '../poll.svelte.js';
	import { Sparkles } from '@lucide/svelte';
	import { activateScene, getHubState } from '#lib/remote/espmatter-hub.remote.js';
	import { iconFor } from '#lib/icons.js';
	import { notifier } from '#lib/notifications.svelte.js';
	import { homeSize, type IntegrationInfo } from '../types';
	import HomeTile from '#lib/components/dash/HomeTile.svelte';

	let { integration, onopen }: { integration: IntegrationInfo; onopen: () => void } = $props();

	const notify = $derived(notifier(integration));
	const Icon = $derived(iconFor(integration.icon));

	/** Slower than the hub view: only the scene highlight follows changes made elsewhere. */
	const POLL_MS = 10_000;

	const hub = $derived(getHubState(integration.id));

	poll(() => hub, POLL_MS);

	const scenes = $derived(hub.current?.scenes ?? []);

	async function run(id: number, name: string) {
		try {
			await activateScene({ id: integration.id, scene: id });
		} catch (e) {
			notify.error(`Could not start ${name}`, e, { key: `scene:${id}` });
		}
	}
</script>

{#if scenes.length}
	<HomeTile size={homeSize(integration)} class="flex flex-col gap-3 bg-surface p-4">
		<button
			class="flex items-center gap-2 self-start rounded-xl text-sm font-semibold text-muted hover:text-fg [&_svg]:size-4"
			onclick={onopen}
		>
			<Icon />{integration.name} · Scenes
		</button>
		<div class="flex flex-wrap gap-2">
			{#each scenes as s (s.id)}
				<button
					class={[
						'flex h-12 items-center gap-2 rounded-2xl px-5 font-medium transition-[background-color,transform] active:scale-95 [&_svg]:size-4',
						s.active ? 'bg-primary text-primary-foreground' : 'bg-raised hover:bg-line'
					]}
					onclick={() => run(s.id, s.name)}
				>
					<Sparkles />{s.name}
				</button>
			{/each}
		</div>
	</HomeTile>
{/if}
