<script lang="ts">
	import { LayoutDashboard } from '@lucide/svelte';
	import type { LayoutProps } from './$types';

	let { children }: LayoutProps = $props();
</script>

<div class="grid min-h-dvh place-items-center overflow-y-auto bg-bg px-4 py-12">
	<div class="w-full max-w-sm animate-slide-up">
		<div class="mb-6 flex justify-center">
			<div class="grid size-12 place-items-center rounded-2xl bg-primary/15 text-primary">
				<LayoutDashboard class="size-5" />
			</div>
		</div>
		<div class="rounded-3xl border border-line bg-surface p-6 shadow-xl">
			{@render children()}
		</div>
	</div>
</div>
