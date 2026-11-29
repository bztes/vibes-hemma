<script lang="ts">
	import { clock } from '#lib/clock.svelte.js';
	import { LayoutDashboard, SlidersVertical } from '@lucide/svelte';
	import { resolve } from '$app/paths';
	import { iconFor } from '#lib/icons.js';

	interface Props {
		apps: { id: string; name: string; icon: string }[];
		/** app shown right now, null on the home screen and in settings */
		activeId: string | null;
		/** on the home screen the dock stays on screen: no handle, no auto-hide */
		onHome: boolean;
		onSettings: boolean;
	}

	let { apps, activeId, onHome, onSettings }: Props = $props();

	/** The dock hides itself after this long without a touch. */
	const HIDE_AFTER = 5000;

	let shown = $state(false);
	const open = $derived(onHome || shown);
	let timer: ReturnType<typeof setTimeout> | undefined;

	function show() {
		shown = true;
		keepOpen();
	}

	function hide() {
		clearTimeout(timer);
		shown = false;
	}

	function keepOpen() {
		clearTimeout(timer);
		if (onHome) return;
		timer = setTimeout(hide, HIDE_AFTER);
	}

	// swipe from the handle: right on wide screens, up on phones
	let start: { x: number; y: number } | null = null;

	function onpointerdown(e: PointerEvent) {
		start = { x: e.clientX, y: e.clientY };
		(e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
	}

	function onpointermove(e: PointerEvent) {
		if (!start || open) return;
		if (e.clientX - start.x > 24 || start.y - e.clientY > 24) show();
	}

	$effect(() => () => clearTimeout(timer));

	// once on home, forget the manual open, so the dock hides when we leave home
	$effect(() => {
		if (onHome) hide();
	});

	const item = (active: boolean) => [
		'group relative grid size-12 place-items-center rounded-2xl transition-[background-color,color,transform] duration-150 active:scale-95 [&_svg]:size-5',
		'focus-visible:ring-2 focus-visible:ring-ring/60 focus-visible:outline-none',
		active ? 'bg-primary/15 text-primary' : 'text-muted hover:bg-raised hover:text-fg'
	];
</script>

<svelte:window onkeydown={(e: KeyboardEvent) => e.key === 'Escape' && hide()} />

<!-- a backdrop catches the tap outside the dock -->
{#if open && !onHome}
	<button class="absolute inset-0 z-40 cursor-default" aria-label="Hide apps" onclick={hide}
	></button>
{/if}

{#if !onHome}
	<button
		class="handle z-40"
		aria-label="Show apps"
		aria-expanded={open}
		onclick={show}
		{onpointerdown}
		{onpointermove}
		onpointerup={() => (start = null)}
	>
		<span></span>
	</button>
{/if}

<nav
	class={[
		'dock z-50 border border-line bg-surface/90 shadow-2xl shadow-black/25 backdrop-blur-xl',
		{ open }
	]}
	aria-label="Apps"
	aria-hidden={!open}
	inert={!open}
	onpointermove={keepOpen}
	onpointerdown={keepOpen}
>
	<span class="clock text-[13px] font-semibold text-muted tabular-nums">{clock.time}</span>

	<a
		href={resolve('/(dash)')}
		class={item(onHome)}
		aria-label="Home"
		aria-current={onHome ? 'page' : undefined}
	>
		<LayoutDashboard />
		<span class="tip">Home</span>
	</a>

	<span class="sep bg-line"></span>

	<div class="items">
		{#each apps as a (a.id)}
			{@const Icon = iconFor(a.icon)}
			<a
				href={resolve('/(dash)/app/[id]', { id: a.id })}
				class={item(a.id === activeId)}
				aria-label={a.name}
				aria-current={a.id === activeId ? 'page' : undefined}
				onclick={hide}
			>
				<Icon />
				<span class="tip">{a.name}</span>
			</a>
		{/each}
	</div>

	<span class="sep bg-line"></span>

	<a
		href={resolve('/(dash)/settings')}
		class={item(onSettings)}
		aria-label="Settings"
		aria-current={onSettings ? 'page' : undefined}
		onclick={hide}
	>
		<SlidersVertical />
		<span class="tip">Settings</span>
	</a>
</nav>

<style>
	.handle {
		position: absolute;
		left: 0;
		top: 50%;
		translate: 0 -50%;
		width: 1.75rem;
		height: 8rem;
		display: grid;
		place-items: center;
		touch-action: none;
		transition: opacity 200ms;
	}
	.handle span {
		width: 5px;
		height: 4rem;
		border-radius: 3px;
		background: color-mix(in oklch, var(--color-fg) 28%, transparent);
		transition:
			background-color 150ms,
			height 150ms,
			width 150ms;
	}
	.handle:hover span {
		height: 5rem;
		background: color-mix(in oklch, var(--color-fg) 55%, transparent);
	}
	.handle[aria-expanded='true'] {
		opacity: 0;
		pointer-events: none;
	}

	.dock {
		position: absolute;
		left: 0.75rem;
		top: 50%;
		translate: 0 -50%;
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 0.375rem;
		max-height: calc(100% - 1.5rem);
		padding: 0.625rem 0.5rem;
		border-radius: 1.5rem;
		transition:
			translate 260ms cubic-bezier(0.16, 1, 0.3, 1),
			opacity 200ms;
	}
	.dock:not(.open) {
		translate: calc(-100% - 1.5rem) -50%;
		opacity: 0;
		pointer-events: none;
	}
	.items {
		display: flex;
		flex-direction: column;
		gap: 0.375rem;
	}
	.clock {
		padding: 0.125rem 0 0.25rem;
	}
	.sep {
		width: 1.75rem;
		height: 1px;
		margin: 0.125rem 0;
		flex-shrink: 0;
	}
	.tip {
		position: absolute;
		left: calc(100% + 0.75rem);
		white-space: nowrap;
		padding: 0.25rem 0.5rem;
		border-radius: 0.375rem;
		font-size: 0.75rem;
		background: var(--color-fg);
		color: var(--color-bg);
		pointer-events: none;
		opacity: 0;
		transition: opacity 120ms;
	}
	a:hover .tip,
	a:focus-visible .tip {
		opacity: 1;
	}

	/* phones: handle and dock at the bottom, like a home bar */
	@media (max-width: 767px) {
		.handle {
			left: 50%;
			top: auto;
			bottom: 0;
			translate: -50% 0;
			width: 10rem;
			height: 1.75rem;
			padding-bottom: env(safe-area-inset-bottom, 0px);
		}
		.handle span,
		.handle:hover span {
			width: 7rem;
			height: 5px;
		}
		.dock {
			left: 50%;
			top: auto;
			bottom: calc(0.75rem + env(safe-area-inset-bottom, 0px));
			translate: -50% 0;
			flex-direction: row;
			max-width: calc(100% - 1.5rem);
			max-height: none;
			padding: 0.5rem 0.625rem;
		}
		.dock:not(.open) {
			translate: -50% calc(100% + 1.5rem);
		}
		.items {
			flex-direction: row;
			overflow-x: auto;
			scrollbar-width: none;
		}
		.clock,
		.tip {
			display: none;
		}
		.sep {
			width: 1px;
			height: 1.75rem;
			margin: 0 0.125rem;
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.dock,
		.handle {
			transition: none;
		}
	}
</style>
