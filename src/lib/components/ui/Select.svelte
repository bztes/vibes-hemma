<!-- A native select styled like Input. -->
<script module lang="ts">
	import { tv } from 'tailwind-variants';

	/** the look of Input */
	export const select = tv({
		base: [
			'w-full rounded-lg border border-line bg-surface px-3 text-sm text-fg',
			'transition-colors focus:border-ring focus:ring-3 focus:ring-ring/20 focus:outline-none',
			'disabled:cursor-not-allowed disabled:opacity-60 aria-invalid:border-danger'
		],
		variants: { size: { sm: 'h-8 text-xs', md: 'h-10', lg: 'h-12 text-base' } },
		defaultVariants: { size: 'md' }
	});
</script>

<script lang="ts">
	import type { HTMLSelectAttributes } from 'svelte/elements';

	type Props = Omit<HTMLSelectAttributes, 'size' | 'value'> & {
		options: readonly { value: string; label: string }[];
		value?: string;
		size?: 'sm' | 'md' | 'lg';
	};

	let { class: className, options, size, value = $bindable(), ...rest }: Props = $props();
</script>

<select class={select({ size, class: className as string })} bind:value {...rest}>
	{#each options as o (o.value)}
		<option value={o.value}>{o.label}</option>
	{/each}
</select>
