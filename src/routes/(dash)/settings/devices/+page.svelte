<script lang="ts">
	import { Lock, Trash2 } from '@lucide/svelte';
	import { getMe } from '#lib/remote/login.remote.js';
	import {
		forgetDevice,
		getDevices,
		lockDevice,
		renameDevice,
		setDeviceSettings
	} from '#lib/remote/devices.remote.js';
	import Badge from '#lib/components/ui/Badge.svelte';
	import Button from '#lib/components/ui/Button.svelte';
	import Card from '#lib/components/ui/Card.svelte';
	import Field from '#lib/components/ui/Field.svelte';
	import Input from '#lib/components/ui/Input.svelte';
	import Select from '#lib/components/ui/Select.svelte';
	import { confirm } from '#lib/components/ui/confirm.svelte.js';
	import { toast } from '#lib/notifications.svelte.js';
	import {
		AMBIENT_AFTER,
		afterLabel,
		SCHEMES,
		SCREEN_OFF_AFTER,
		type AmbientAfter,
		type SchemeId,
		type ScreenOffAfter,
		type ThemeChoice
	} from '#lib/types.js';

	type Row = Awaited<ReturnType<typeof getDevices>>[number];

	const me = $derived(await getMe());
	const devices = $derived(await getDevices());

	const ambientOptions = AMBIENT_AFTER.map((s) => ({ value: String(s), label: afterLabel(s) }));
	const screenOptions = SCREEN_OFF_AFTER.map((s) => ({ value: String(s), label: afterLabel(s) }));
	const themeOptions = [
		{ value: 'system', label: 'System' },
		{ value: 'light', label: 'Light' },
		{ value: 'dark', label: 'Dark' }
	] satisfies { value: ThemeChoice; label: string }[];
	const schemeOptions = SCHEMES.map((s) => ({ value: s.id, label: s.label }));

	const relative = new Intl.RelativeTimeFormat([], { numeric: 'auto' });
	function seen(date: Date) {
		const minutes = Math.round((date.getTime() - Date.now()) / 60_000);
		if (minutes > -60) return 'in the last hour';
		const hours = Math.round(minutes / 60);
		if (hours > -24) return relative.format(hours, 'hour');
		return relative.format(Math.round(hours / 24), 'day');
	}

	async function run(action: Promise<unknown>, failed: string) {
		try {
			await action;
		} catch (e) {
			toast.error(failed, e);
		}
	}

	const picked = (e: Event) => (e.currentTarget as HTMLSelectElement).value;

	function save(
		d: Row,
		patch: Omit<Parameters<typeof setDeviceSettings>[0], 'device'>,
		failed: string
	) {
		return run(
			setDeviceSettings({ device: { userId: d.userId, deviceId: d.deviceId }, ...patch }),
			failed
		);
	}

	function rename(d: Row, e: Event) {
		const input = e.currentTarget as HTMLInputElement;
		const name = input.value.trim();
		if (!name || name === d.name) {
			input.value = d.name;
			return;
		}
		void run(renameDevice({ deviceId: d.deviceId, name }), 'Could not rename the device');
	}

	async function forget(d: Row) {
		const ok = await confirm({
			title: `Forget ${d.name}?`,
			description:
				'Its settings go back to the defaults. If it is still in use, it shows up again with its next request.',
			confirmLabel: 'Forget'
		});
		if (ok)
			await run(
				forgetDevice({ userId: d.userId, deviceId: d.deviceId }),
				'Could not forget the device'
			);
	}
</script>

<h1 class="text-2xl font-bold tracking-tight">Devices</h1>

<p class="-mt-3 text-sm text-muted">
	{me.role === 'admin'
		? 'Every tablet and browser, for each user who logged in there.'
		: 'The tablets and browsers you logged in on.'}
	Timers, theme, color scheme and PIN unlock are your own on each of them; the name is shared{me.role ===
	'admin'
		? ''
		: ' and set by an admin'}.
</p>
{#each devices as d (`${d.deviceId}/${d.userId}`)}
	<Card class="border border-line">
		<div class="grid gap-4">
			<div class="flex flex-wrap items-end gap-3">
				{#if me.role === 'admin'}
					<Field label="Name" for="name-{d.deviceId}-{d.userId}" class="min-w-48 flex-1">
						<Input
							id="name-{d.deviceId}-{d.userId}"
							value={d.name}
							maxlength={60}
							onchange={(e: Event) => rename(d, e)}
						/>
					</Field>
				{:else}
					<h2 class="min-w-48 flex-1 self-center text-lg font-semibold">{d.name}</h2>
				{/if}
				<div class="flex gap-1">
					{#if d.unlocked && !d.current}
						<Button
							size="icon-sm"
							variant="ghost"
							aria-label="Lock settings"
							title="Lock settings"
							onclick={() =>
								run(
									lockDevice({ userId: d.userId, deviceId: d.deviceId }),
									'Could not lock the device'
								)}
						>
							<Lock />
						</Button>
					{/if}
					{#if !d.current}
						<Button
							size="icon-sm"
							variant="danger-ghost"
							aria-label="Forget"
							title="Forget"
							onclick={() => forget(d)}
						>
							<Trash2 />
						</Button>
					{/if}
				</div>
			</div>
			<div class="flex flex-wrap items-center gap-2 text-sm text-muted">
				{#if me.role === 'admin'}<span class="font-medium text-fg">{d.username}</span>{/if}
				{#if d.current}<Badge tone="primary">You here</Badge>
				{:else if d.thisDevice}<Badge>This device</Badge>{/if}
				{#if d.unlocked}<Badge>Unlocked</Badge>{/if}
				<span>last used {seen(d.lastSeenAt)}</span>
			</div>
			<div class="grid gap-4 sm:grid-cols-2">
				<Field label="Ambient screen after" for="ambient-{d.deviceId}-{d.userId}">
					<Select
						id="ambient-{d.deviceId}-{d.userId}"
						options={ambientOptions}
						value={String(d.ambientAfter)}
						onchange={(e: Event) =>
							save(
								d,
								{ ambientAfter: Number(picked(e)) as AmbientAfter },
								'Could not save the ambient screen setting'
							)}
					/>
				</Field>
				<Field label="Screen off after" for="screen-{d.deviceId}-{d.userId}">
					<Select
						id="screen-{d.deviceId}-{d.userId}"
						options={screenOptions}
						value={String(d.screenOffAfter)}
						onchange={(e: Event) =>
							save(
								d,
								{ screenOffAfter: Number(picked(e)) as ScreenOffAfter },
								'Could not save the screen setting'
							)}
					/>
				</Field>
				<Field label="Theme" for="theme-{d.deviceId}-{d.userId}">
					<Select
						id="theme-{d.deviceId}-{d.userId}"
						options={themeOptions}
						value={d.theme}
						onchange={(e: Event) =>
							save(d, { theme: picked(e) as ThemeChoice }, 'Could not save the theme')}
					/>
				</Field>
				<Field label="Color scheme" for="scheme-{d.deviceId}-{d.userId}">
					<Select
						id="scheme-{d.deviceId}-{d.userId}"
						options={schemeOptions}
						value={d.scheme}
						onchange={(e: Event) =>
							save(d, { scheme: picked(e) as SchemeId }, 'Could not save the color scheme')}
					/>
				</Field>
			</div>
		</div>
	</Card>
{/each}
