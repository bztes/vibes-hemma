<script lang="ts">
	import { LogOut } from '@lucide/svelte';
	import { changePassword, getMe } from '#lib/remote/login.remote.js';
	import TwoFactorCard from '#lib/components/account/TwoFactorCard.svelte';
	import Badge from '#lib/components/ui/Badge.svelte';
	import Button from '#lib/components/ui/Button.svelte';
	import Card from '#lib/components/ui/Card.svelte';
	import Field from '#lib/components/ui/Field.svelte';
	import Input from '#lib/components/ui/Input.svelte';
	import { toast } from '#lib/notifications.svelte.js';

	const me = $derived(await getMe());

	const change = changePassword.enhance(async ({ element, submit }) => {
		if (!(await submit())) return;
		if (!changePassword.result?.success) return;
		element.reset();
		toast.success('Password changed', 'Other devices have to log in again.');
	});
</script>

<div class="flex flex-wrap items-center justify-between gap-3">
	<div class="grid gap-1">
		<h1 class="text-2xl font-bold tracking-tight">Account</h1>
		<p class="flex items-center gap-2 text-sm text-muted">
			Logged in as <strong class="text-fg">{me.username}</strong>
			{#if me.role === 'admin'}<Badge tone="primary">Admin</Badge>{/if}
		</p>
	</div>
	<form method="POST" action="/logout">
		<Button type="submit" variant="outline">
			<LogOut /> Log out
		</Button>
	</form>
</div>

<Card class="border border-line" title="Password">
	<form class="grid max-w-sm gap-4" {...change}>
		<Field
			label="Current password"
			for="pw-current"
			issues={changePassword.fields._current.issues()}
		>
			<Input
				id="pw-current"
				{...changePassword.fields._current.as('password')}
				autocomplete="current-password"
				required
			/>
		</Field>
		<Field
			label="New password"
			for="pw-new"
			hint="At least 8 characters"
			issues={changePassword.fields._new.issues()}
		>
			<Input
				id="pw-new"
				{...changePassword.fields._new.as('password')}
				autocomplete="new-password"
				required
			/>
		</Field>
		<Field
			label="Repeat new password"
			for="pw-confirm"
			issues={changePassword.fields._confirm.issues()}
		>
			<Input
				id="pw-confirm"
				{...changePassword.fields._confirm.as('password')}
				autocomplete="new-password"
				required
			/>
		</Field>
		<div>
			<Button type="submit" variant="primary" loading={!!changePassword.pending}>
				Change password
			</Button>
		</div>
	</form>
</Card>

<TwoFactorCard />
