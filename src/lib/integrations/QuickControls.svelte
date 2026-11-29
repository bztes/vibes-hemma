<!--
	The quick controls an integration puts on the home screen, e.g. the player while music plays.
	A type without any renders nothing; each one also renders nothing while it has nothing to offer.
-->
<script lang="ts">
	import type { IntegrationInfo } from './types';
	import { partsOf } from './registry';

	interface Props {
		integration: IntegrationInfo;
		/** opens the full view of the integration */
		onopen: () => void;
	}

	let { integration, onopen }: Props = $props();

	const Quick = $derived(partsOf(integration.type)?.Quick);
</script>

{#if Quick}
	<Quick {integration} {onopen} />
{/if}
