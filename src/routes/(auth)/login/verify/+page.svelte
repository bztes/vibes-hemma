<script lang="ts">
	import { ShieldCheck } from '@lucide/svelte';
	import { page } from '$app/state';
	import { verifyLogin } from '#lib/remote/login.remote.js';
	import Button from '#lib/components/ui/Button.svelte';
	import Field from '#lib/components/ui/Field.svelte';
	import Input from '#lib/components/ui/Input.svelte';
	import Issues from '../../Issues.svelte';

	let recovery = $state(false);
	const to = $derived(page.url.searchParams.get('to') ?? '');
</script>

<svelte:head><title>Two-factor authentication</title></svelte:head>

<h1 class="text-lg font-semibold">Two-factor authentication</h1>
<p class="mt-1 mb-6 text-sm text-muted">
	{#if recovery}
		Enter one of your recovery codes. Each code works only once.
	{:else}
		Enter the 6-digit code from your authenticator app.
	{/if}
</p>

<form {...verifyLogin} class="grid gap-4">
	<input {...verifyLogin.fields.to.as('hidden', to)} />
	{#key recovery}
		<Field label={recovery ? 'Recovery code' : 'Code'} for="verify-code">
			<Input
				id="verify-code"
				{...verifyLogin.fields._code.as('text')}
				autocomplete="one-time-code"
				inputmode={recovery ? 'text' : 'numeric'}
				placeholder={recovery ? 'xxxxx-xxxxx' : '123456'}
				class="font-mono tracking-widest"
				required
				autofocus
			/>
		</Field>
	{/key}
	<Issues issues={verifyLogin.fields.allIssues()} />
	<Button type="submit" variant="primary" class="mt-2 w-full" loading={!!verifyLogin.pending}>
		<ShieldCheck /> Verify
	</Button>
</form>

<div class="mt-4 flex items-center justify-between text-sm">
	<button type="button" class="text-muted hover:text-fg" onclick={() => (recovery = !recovery)}>
		{recovery ? 'Use authenticator app' : 'Use a recovery code'}
	</button>
	<form method="POST" action="/logout">
		<button type="submit" class="text-muted hover:text-fg">Cancel</button>
	</form>
</div>
