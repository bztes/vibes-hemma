<!-- A QR code as server-generated svg (qrSvg in #lib/server/totp), on white so any theme scans. -->
<script lang="ts">
	let { svg }: { svg: string } = $props();
</script>

<div class="rounded-2xl bg-white p-2 [&_svg]:h-auto [&_svg]:w-full">
	<!-- eslint-disable-next-line svelte/no-at-html-tags -->
	{@html svg}
</div>
