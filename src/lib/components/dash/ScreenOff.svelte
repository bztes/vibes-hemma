<!--
	The screen while it is off: all black, over everything. A tap or a key turns it on again; the tap
	only wakes the screen, it does not reach the controls below.
-->
<script lang="ts">
	import { fade } from 'svelte/transition';
	import { FADE_MS, screen } from '#lib/screen.svelte.js';
</script>

<svelte:window
	onkeydown={(e: KeyboardEvent) => {
		if (!screen.off) return;
		e.preventDefault();
		e.stopImmediatePropagation();
		screen.wake();
	}}
/>

{#if screen.off}
	<button
		class="fixed inset-0 z-[60] cursor-none bg-black"
		aria-label="Turn the screen on"
		onclick={() => screen.wake()}
		in:fade={{ duration: FADE_MS }}
	></button>
{/if}
