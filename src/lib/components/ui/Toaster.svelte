<script lang="ts">
	import { CircleCheck, CircleAlert, Info, LoaderCircle, TriangleAlert, X } from '@lucide/svelte';
	import { fly } from 'svelte/transition';
	import { flip } from 'svelte/animate';
	import { iconFor } from '#lib/icons.js';
	import {
		dismiss,
		pauseToasts,
		resumeToasts,
		toasts,
		type Toast
	} from '#lib/notifications.svelte.js';

	const icons = {
		success: CircleCheck,
		error: CircleAlert,
		warning: TriangleAlert,
		info: Info,
		loading: LoaderCircle
	};
	const colors = {
		success: 'text-success',
		error: 'text-danger',
		warning: 'text-warning',
		info: 'text-muted',
		loading: 'text-muted animate-spin'
	};

	async function run(t: Toast) {
		dismiss(t.id);
		await t.action?.run();
	}
</script>

<section
	class="pointer-events-none fixed right-4 bottom-4 z-50 flex w-[calc(100%-2rem)] max-w-sm flex-col gap-2"
	aria-label="Notifications"
	aria-live="polite"
	onpointerenter={pauseToasts}
	onpointerleave={resumeToasts}
	onfocusin={pauseToasts}
	onfocusout={resumeToasts}
>
	{#each toasts as t (t.id)}
		{@const Icon = icons[t.tone]}
		{@const SourceIcon = t.source?.icon ? iconFor(t.source.icon) : null}
		<div
			animate:flip={{ duration: 200 }}
			in:fly={{ y: 12, duration: 200 }}
			out:fly={{ x: 40, duration: 150 }}
			class="pointer-events-auto flex items-start gap-3 rounded-2xl border border-line bg-surface/95 p-3.5 shadow-xl backdrop-blur"
		>
			<Icon class={['mt-0.5 size-4 shrink-0', colors[t.tone]]} />
			<div class="min-w-0 flex-1">
				{#if t.source}
					<p class="mb-0.5 flex items-center gap-1 text-[11px] font-medium text-muted">
						{#if SourceIcon}<SourceIcon class="size-3" />{/if}
						{t.source.name}
					</p>
				{/if}
				<p class="text-sm font-medium">{t.title}</p>
				{#if t.description}
					<p class="mt-0.5 text-xs break-words whitespace-pre-wrap text-muted">{t.description}</p>
				{/if}
			</div>
			{#if t.action}
				<button
					class="-my-1 shrink-0 rounded-xl px-2.5 py-1.5 text-sm font-medium text-primary hover:bg-raised"
					onclick={() => run(t)}
				>
					{t.action.label}
				</button>
			{/if}
			<button
				class="rounded-full p-0.5 text-muted hover:text-fg"
				onclick={() => dismiss(t.id)}
				aria-label="Dismiss"
			>
				<X class="size-3.5" />
			</button>
		</div>
	{/each}
</section>
