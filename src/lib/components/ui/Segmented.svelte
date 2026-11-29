<!-- Pick one of a few options, e.g. a thermostat mode. -->
<script lang="ts" generics="T extends string | number">
	interface Props {
		label: string;
		options: { value: T; label: string }[];
		value: T | null | undefined;
		disabled?: boolean;
		onchange: (v: T) => void;
	}

	let { label, options, value, disabled = false, onchange }: Props = $props();
</script>

<div class="grid gap-2">
	<span class="text-sm font-medium">{label}</span>
	<div class="flex flex-wrap gap-1 rounded-2xl bg-raised p-1" role="radiogroup" aria-label={label}>
		{#each options as o (o.value)}
			<button
				type="button"
				role="radio"
				aria-checked={o.value === value}
				{disabled}
				class={[
					'h-10 min-w-16 flex-1 rounded-xl px-3 text-sm font-medium transition-colors disabled:opacity-50',
					o.value === value ? 'bg-surface text-fg shadow-sm' : 'text-muted hover:text-fg'
				]}
				onclick={() => onchange(o.value)}
			>
				{o.label}
			</button>
		{/each}
	</div>
</div>
