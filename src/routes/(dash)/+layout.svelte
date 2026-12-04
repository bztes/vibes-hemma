<script lang="ts">
	import { goto } from '$app/navigation';
	import { page } from '$app/state';
	import { resolve } from '$app/paths';
	import { listIntegrations } from '#lib/remote/integrations.remote.js';
	import { getHomeAfter, getScreenOffAfter } from '#lib/remote/settings.remote.js';
	import { offerAppUpdate } from '#lib/app-update.js';
	import { screen } from '#lib/screen.svelte.js';
	import Dock from '#lib/components/dash/Dock.svelte';
	import HomeScreen from '#lib/components/dash/HomeScreen.svelte';
	import ScreenOff from '#lib/components/dash/ScreenOff.svelte';
	import IntegrationView from '#lib/integrations/IntegrationView.svelte';
	import { SERVICES } from '#lib/integrations/registry.js';
	import type { LayoutProps } from './$types';

	let { children }: LayoutProps = $props();

	const integrations = $derived(await listIntegrations());
	const homeAfter = $derived(await getHomeAfter());
	const screenOffAfter = $derived(await getScreenOffAfter());

	const onSettings = $derived(page.route.id?.startsWith('/(dash)/settings') ?? false);
	const requestedId = $derived(page.params.id);
	const active = $derived(onSettings ? undefined : integrations.find((a) => a.id === requestedId));
	const onHome = $derived(!onSettings && !active);

	// back to the home screen when nobody touched the tablet for a while
	let idle: ReturnType<typeof setTimeout> | undefined;

	function touched() {
		screen.touched();
		clearTimeout(idle);
		if (onHome || !homeAfter) return;
		idle = setTimeout(() => void goto(resolve('/(dash)')), homeAfter * 1000);
	}

	// every navigation and every change of the setting starts the wait anew
	$effect(() => {
		void [page.url.pathname, homeAfter];
		touched();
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
	{#if active}
		{#key active.id}
			<IntegrationView integration={active} />
		{/key}
	{:else if onHome}
		<HomeScreen {integrations} />
	{/if}

	{@render children()}

	<Dock apps={integrations} activeId={active?.id ?? null} {onHome} {onSettings} />
</div>

{#each SERVICES as { kind, Services } (kind)}
	<Services integrations={integrations.filter((i) => i.type === kind)} />
{/each}

<ScreenOff />
