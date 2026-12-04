<script lang="ts">
	import { page } from '$app/state';
	import { listIntegrations } from '#lib/remote/integrations.remote.js';
	import { getAmbientAfter, getScreenOffAfter } from '#lib/remote/settings.remote.js';
	import { offerAppUpdate } from '#lib/app-update.js';
	import { screen } from '#lib/screen.svelte.js';
	import { ambient } from '#lib/ambient.svelte.js';
	import { goHome, trackHistory } from '#lib/home.js';
	import Ambient from '#lib/components/dash/Ambient.svelte';
	import HomeScreen from '#lib/components/dash/HomeScreen.svelte';
	import ScreenOff from '#lib/components/dash/ScreenOff.svelte';
	import IntegrationView from '#lib/integrations/IntegrationView.svelte';
	import { SERVICES } from '#lib/integrations/registry.js';
	import type { LayoutProps } from './$types';

	let { children }: LayoutProps = $props();

	const integrations = $derived(await listIntegrations());
	const ambientAfter = $derived(await getAmbientAfter());
	const screenOffAfter = $derived(await getScreenOffAfter());

	const onSettings = $derived(page.route.id?.startsWith('/(dash)/settings') ?? false);
	const requestedId = $derived(page.params.id);
	const active = $derived(onSettings ? undefined : integrations.find((a) => a.id === requestedId));
	const onHome = $derived(!onSettings && !active);

	// back from an app is the home screen, and the app stays as it was (album, tab, scrolled to):
	// apps opened since the tablet was last idle stay mounted, out of sight
	let kept = $state<string[]>([]);
	const mounted = $derived(integrations.filter((i) => i.id === active?.id || kept.includes(i.id)));
	$effect(() => {
		if (active && !kept.includes(active.id)) kept.push(active.id);
	});

	// going home clears the history, so back on the home screen leads nowhere
	trackHistory();

	// the ambient screen when nobody touched the tablet for a while
	let idle: ReturnType<typeof setTimeout> | undefined;

	function waitForIdle() {
		clearTimeout(idle);
		if (!ambientAfter || ambient.open) return;
		idle = setTimeout(() => ambient.show(), ambientAfter * 1000);
	}

	/** how long the ambient screen shows before the home screen replaces the app behind it */
	const HOME_BEHIND_MS = 5000;

	// behind the ambient screen, the app makes way for the home screen and every app starts afresh
	// next time; a tap before that is back in the app
	$effect(() => {
		if (!ambient.open) return;
		const id = setTimeout(() => {
			void (onHome ? Promise.resolve() : goHome()).then(() => (kept = []));
		}, HOME_BEHIND_MS);
		return () => clearTimeout(id);
	});

	function touched() {
		screen.touched();
		waitForIdle();
	}

	// every navigation, change of the setting and closing of the ambient screen starts the wait anew
	$effect(() => {
		void [page.url.pathname, ambientAfter, ambient.open];
		waitForIdle();
		return () => clearTimeout(idle);
	});

	// the screen goes off after a longer while, and on again with a touch or a notification
	$effect(() => {
		screen.setTimeout(screenOffAfter);
		return () => screen.setTimeout(0);
	});

	// in the Android app: offer its update once the server has a newer APK
	$effect(() => {
		void offerAppUpdate();
	});
</script>

<svelte:window onpointerdowncapture={touched} onkeydowncapture={touched} onwheelcapture={touched} />

<svelte:head>
	<title>{onSettings ? 'Settings' : (active?.name ?? 'Home')}</title>
</svelte:head>

<!-- once the screen is dark, the browser skips drawing the dashboard; everything stays loaded -->
<div
	class={[
		'relative h-dvh w-full overflow-hidden bg-bg',
		screen.dark && '[content-visibility:hidden]'
	]}
>
	{#each mounted as integration (integration.id)}
		{@const shown = integration.id === active?.id}
		<div
			class={['absolute inset-0', !shown && 'pointer-events-none [content-visibility:hidden]']}
			inert={!shown}
		>
			<IntegrationView {integration} shown={shown && !ambient.open} />
		</div>
	{/each}
	{#if onHome}
		<HomeScreen {integrations} />
	{/if}

	{@render children()}
</div>

{#each SERVICES as { provider, Services } (provider)}
	<Services integrations={integrations.filter((i) => i.provider === provider)} />
{/each}

<Ambient {integrations} />

<ScreenOff />
