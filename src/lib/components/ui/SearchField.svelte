<!--
	The search box of a view: a pill with a search icon and a clear button. Escape clears it.
	`onsubmit` runs on Enter, for searches too slow to run on every key.
-->
<script lang="ts">
	import { Search, X } from '@lucide/svelte';

	interface Props {
		value: string;
		placeholder: string;
		class?: string;
		onsubmit?: (value: string) => void;
		onclear?: () => void;
	}

	let { value = $bindable(), placeholder, class: className, onsubmit, onclear }: Props = $props();

	function clear() {
		value = '';
		onclear?.();
	}
</script>

<form
	role="search"
	class={[
		'flex h-11 w-full items-center gap-2 rounded-full bg-surface px-4 text-muted focus-within:ring-2 focus-within:ring-ring/40',
		className
	]}
	onsubmit={(e) => {
		e.preventDefault();
		onsubmit?.(value);
	}}
>
	<Search class="size-4 shrink-0" />
	<input
		type="search"
		enterkeyhint="search"
		aria-label={placeholder}
		class="min-w-0 flex-1 bg-transparent text-fg outline-none placeholder:text-muted [&::-webkit-search-cancel-button]:hidden"
		{placeholder}
		bind:value
		onkeydown={(e) => {
			if (e.key === 'Escape') clear();
		}}
	/>
	{#if value}
		<button type="button" aria-label="Clear search" onclick={clear}>
			<X class="size-4" />
		</button>
	{/if}
</form>
