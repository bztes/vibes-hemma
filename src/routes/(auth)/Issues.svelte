<script lang="ts">
	interface Props {
		/** issues of the whole form (not of a single field) */
		issues: { message: string; path?: unknown[] }[] | undefined;
	}

	let { issues }: Props = $props();
</script>

{#each issues?.filter((i) => !i.path?.length) ?? [] as issue (issue.message)}
	<p class="rounded-xl bg-danger/10 px-3 py-2 text-sm text-danger" role="alert">
		{issue.message}
	</p>
{/each}
