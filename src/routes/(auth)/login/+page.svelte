<script lang="ts">
	import { LogIn } from '@lucide/svelte';
	import { page } from '$app/state';
	import { login } from '#lib/remote/login.remote.js';
	import Button from '#lib/components/ui/Button.svelte';
	import Field from '#lib/components/ui/Field.svelte';
	import Input from '#lib/components/ui/Input.svelte';
	import Issues from '../Issues.svelte';

	/** where the device wanted to go before it had to log in */
	const to = $derived(page.url.searchParams.get('to') ?? '');
</script>

<svelte:head><title>Log in</title></svelte:head>

<h1 class="text-lg font-semibold">Log in</h1>
<p class="mt-1 mb-6 text-sm text-muted">This device stays logged in while it is used.</p>

<form {...login} class="grid gap-4">
	<input {...login.fields.to.as('hidden', to)} />
	<Field label="Username" for="login-user" issues={login.fields.username.issues()}>
		<Input
			id="login-user"
			{...login.fields.username.as('text')}
			autocomplete="username"
			autocapitalize="none"
			required
		/>
	</Field>
	<Field label="Password" for="login-pw" issues={login.fields._password.issues()}>
		<Input
			id="login-pw"
			{...login.fields._password.as('password')}
			autocomplete="current-password"
			required
		/>
	</Field>
	<Issues issues={login.fields.allIssues()} />
	<Button type="submit" variant="primary" class="mt-2 w-full" loading={!!login.pending}>
		<LogIn /> Log in
	</Button>
</form>
