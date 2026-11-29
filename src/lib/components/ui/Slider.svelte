<!-- A touch-friendly range: shows the value while dragging, reports it when let go. -->
<script lang="ts">
	interface Props {
		label: string;
		value: number;
		min?: number;
		max?: number;
		step?: number;
		disabled?: boolean;
		format?: (v: number) => string;
		/** CSS background of the track, e.g. a gradient */
		track?: string;
		onchange: (v: number) => void;
	}

	let {
		label,
		value,
		min = 0,
		max = 100,
		step = 1,
		disabled = false,
		format = String,
		track,
		onchange
	}: Props = $props();

	/** while dragging: the value under the finger */
	let dragging = $state<number | null>(null);
	const shown = $derived(dragging ?? value);
	const fill = $derived(((shown - min) / (max - min || 1)) * 100);
</script>

<label class="grid gap-2">
	<span class="flex items-baseline justify-between text-sm">
		<span class="font-medium">{label}</span>
		<span class="text-muted tabular-nums">{format(shown)}</span>
	</span>
	<input
		type="range"
		class="slider"
		style:--fill="{fill}%"
		style:--track={track}
		{min}
		{max}
		{step}
		{disabled}
		value={shown}
		aria-label={label}
		oninput={(e) => (dragging = Number(e.currentTarget.value))}
		onchange={(e) => {
			const v = Number(e.currentTarget.value);
			onchange(v);
			dragging = null;
		}}
	/>
</label>

<style>
	.slider {
		appearance: none;
		width: 100%;
		height: 2.75rem;
		border-radius: 1rem;
		background: var(
			--track,
			linear-gradient(
				90deg,
				var(--color-primary) 0 var(--fill),
				var(--color-raised) var(--fill) 100%
			)
		);
		border: 1px solid var(--color-line);
		cursor: pointer;
		touch-action: pan-y;
	}
	.slider:disabled {
		opacity: 0.5;
		cursor: not-allowed;
	}
	.slider:focus-visible {
		outline: 2px solid color-mix(in oklch, var(--color-ring) 60%, transparent);
		outline-offset: 2px;
	}
	.slider::-webkit-slider-thumb {
		appearance: none;
		width: 1.25rem;
		height: 2.25rem;
		border-radius: 0.75rem;
		background: white;
		box-shadow: 0 1px 4px rgb(0 0 0 / 0.35);
	}
	.slider::-moz-range-thumb {
		width: 1.25rem;
		height: 2.25rem;
		border: 0;
		border-radius: 0.75rem;
		background: white;
		box-shadow: 0 1px 4px rgb(0 0 0 / 0.35);
	}
</style>
