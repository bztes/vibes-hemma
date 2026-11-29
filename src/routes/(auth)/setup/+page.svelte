<script lang="ts">
	import { UserPlus } from '@lucide/svelte';
	import { setup } from '#lib/remote/login.remote.js';
	import Button from '#lib/components/ui/Button.svelte';
	import Field from '#lib/components/ui/Field.svelte';
	import Input from '#lib/components/ui/Input.svelte';
	import Issues from '../Issues.svelte';
</script>

<svelte:head><title>Create account</title></svelte:head>

<h1 class="text-lg font-semibold">Create the first account</h1>
<p class="mt-1 mb-6 text-sm text-muted">
	This is the first start of the dashboard. The account becomes an admin; after that, signup is
	closed and admins add further users in the settings.
</p>

<form {...setup} class="grid gap-4">
	<Field label="Username" for="setup-user" issues={setup.fields.username.issues()}>
		<Input
			id="setup-user"
			{...setup.fields.username.as('text')}
			autocomplete="username"
			autocapitalize="none"
			required
		/>
	</Field>
	<Field
		label="Password"
		for="setup-pw"
		hint="At least 8 characters"
		issues={setup.fields._password.issues()}
	>
		<Input
			id="setup-pw"
			{...setup.fields._password.as('password')}
			autocomplete="new-password"
			required
		/>
	</Field>
	<Field label="Repeat password" for="setup-confirm" issues={setup.fields._confirm.issues()}>
		<Input
			id="setup-confirm"
			{...setup.fields._confirm.as('password')}
			autocomplete="new-password"
			required
		/>
	</Field>
	<Issues issues={setup.fields.allIssues()} />
	<Button type="submit" variant="primary" class="mt-2 w-full" loading={!!setup.pending}>
		<UserPlus /> Create account
	</Button>
</form>
