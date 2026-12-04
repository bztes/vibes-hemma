<script lang="ts">
	import { asset } from '$app/paths';
	// self-hosted, so the wall display works offline; the opsz axis gives the big clock Inter's display cut
	import '@fontsource-variable/inter/opsz.css';
	import './layout.css';
	import favicon from '#lib/assets/favicon.svg';
	import Toaster from '#lib/components/ui/Toaster.svelte';
	import ConfirmDialog from '#lib/components/ui/ConfirmDialog.svelte';
	import { getDeviceSettings } from '#lib/remote/settings.remote.js';
	import { theme } from '#lib/theme.svelte.js';
	import type { LayoutProps } from './$types';

	let { children }: LayoutProps = $props();

	const settings = $derived(await getDeviceSettings());

	$effect(() => theme.use(settings.theme));
	$effect(() => theme.useScheme(settings.scheme));
</script>

<svelte:head>
	<link rel="icon" href={favicon} />
	<link rel="apple-touch-icon" href={asset('apple-touch-icon.png')} />
	<link rel="manifest" href={asset('manifest.webmanifest')} />
	<meta name="application-name" content="Tavla" />
	<meta name="apple-mobile-web-app-title" content="Tavla" />
</svelte:head>

{@render children()}

<Toaster />
<ConfirmDialog />
