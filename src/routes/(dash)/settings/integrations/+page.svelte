<script lang="ts">
	import {
		Blocks,
		ChevronDown,
		ChevronLeft,
		ChevronUp,
		CircleCheck,
		Pencil,
		Plus,
		Trash2
	} from '@lucide/svelte';
	import {
		deleteIntegration,
		getIntegrationConfig,
		listIntegrations,
		moveIntegration,
		saveIntegration,
		testIntegration
	} from '#lib/remote/integrations.remote.js';
	import { ICONS, ICON_KEYS, iconFor, type IconKey } from '#lib/icons.js';
	import {
		INTEGRATIONS,
		INTEGRATION_PROVIDERS,
		type ConfigField,
		type IntegrationInfo,
		type IntegrationProvider
	} from '#lib/integrations/types.js';
	import Button from '#lib/components/ui/Button.svelte';
	import Card from '#lib/components/ui/Card.svelte';
	import Dialog from '#lib/components/ui/Dialog.svelte';
	import EmptyState from '#lib/components/ui/EmptyState.svelte';
	import Field from '#lib/components/ui/Field.svelte';
	import Input from '#lib/components/ui/Input.svelte';
	import Select from '#lib/components/ui/Select.svelte';
	import { confirm } from '#lib/components/ui/confirm.svelte.js';
	import { errorMessage, toast } from '#lib/notifications.svelte.js';

	const integrations = $derived(await listIntegrations());

	interface Draft {
		id?: string;
		provider: IntegrationProvider;
		name: string;
		icon: IconKey;
		config: Record<string, string>;
		/** secrets the stored integration has: empty fields keep them */
		secretsSet: string[];
	}

	let open = $state(false);
	let draft = $state<Draft | null>(null);
	let busy = $state<'test' | 'save' | null>(null);
	let status = $state<{ ok: boolean; text: string } | null>(null);

	const fields = $derived<readonly ConfigField[]>(draft ? INTEGRATIONS[draft.provider].fields : []);

	function add() {
		draft = null;
		status = null;
		open = true;
	}

	function pick(provider: IntegrationProvider) {
		const t = INTEGRATIONS[provider];
		draft = {
			provider,
			name: t.label.replace(/ \(.*\)$/, ''),
			icon: t.icon,
			config: Object.fromEntries(
				t.fields.map((f: ConfigField) => [f.key, f.options?.[0].value ?? ''])
			),
			secretsSet: []
		};
	}

	async function edit(i: IntegrationInfo) {
		status = null;
		try {
			const { config, secretsSet } = await getIntegrationConfig(i.id);
			draft = {
				id: i.id,
				provider: i.provider,
				name: i.name,
				icon: i.icon as IconKey,
				config: { ...config },
				secretsSet
			};
			open = true;
		} catch (e) {
			toast.error('Could not open the integration', e);
		}
	}

	const payload = (d: Draft) => ({
		id: d.id,
		provider: d.provider,
		name: d.name,
		icon: d.icon,
		config: { ...d.config }
	});

	async function test() {
		if (!draft) return;
		busy = 'test';
		status = null;
		try {
			status = { ok: true, text: await testIntegration(payload(draft)) };
		} catch (e) {
			status = { ok: false, text: errorMessage(e) };
		} finally {
			busy = null;
		}
	}

	async function save(e: SubmitEvent) {
		e.preventDefault();
		if (!draft) return;
		busy = 'save';
		status = null;
		try {
			const name = await saveIntegration(payload(draft));
			toast.success(draft.id ? `Saved ${name}` : `Added ${name}`);
			open = false;
		} catch (err) {
			status = { ok: false, text: errorMessage(err) };
		} finally {
			busy = null;
		}
	}

	async function move(id: string, direction: 'up' | 'down') {
		await moveIntegration({ id, direction }).catch((e) => toast.error('Could not move it', e));
	}

	async function remove(i: IntegrationInfo) {
		const ok = await confirm({
			title: `Remove ${i.name}?`,
			description:
				'It disappears from the dock on every tablet. Nothing is changed on the service itself.',
			confirmLabel: 'Remove',
			danger: true
		});
		if (ok) await deleteIntegration(i.id).catch((e) => toast.error('Could not remove it', e));
	}
</script>

<div class="flex flex-wrap items-center justify-between gap-3">
	<h1 class="text-2xl font-bold tracking-tight">Integrations</h1>
	<Button variant="primary" size="sm" onclick={add}><Plus />Add integration</Button>
</div>

<Card class="border border-line" flush>
	{#if !integrations.length}
		<EmptyState
			icon={Blocks}
			title="Nothing connected yet"
			description="Connect your smart home hub or music server. Each one gets its own view in the dock."
		/>
	{:else}
		<ul class="divide-y divide-line">
			{#each integrations as i, n (i.id)}
				{@const Icon = iconFor(i.icon)}
				<li class="flex items-center gap-3 px-4 py-3">
					<span
						class="grid size-10 shrink-0 place-items-center rounded-xl bg-primary/15 text-primary"
					>
						<Icon class="size-5" />
					</span>
					<div class="min-w-0 flex-1">
						<p class="truncate font-medium">{i.name}</p>
						<p class="truncate text-xs text-muted">
							{INTEGRATIONS[i.provider]?.label ?? i.provider}
						</p>
					</div>
					<div class="flex shrink-0 items-center gap-0.5">
						<Button
							variant="ghost"
							size="icon-sm"
							aria-label="Move {i.name} up"
							disabled={n === 0}
							onclick={() => move(i.id, 'up')}
						>
							<ChevronUp />
						</Button>
						<Button
							variant="ghost"
							size="icon-sm"
							aria-label="Move {i.name} down"
							disabled={n === integrations.length - 1}
							onclick={() => move(i.id, 'down')}
						>
							<ChevronDown />
						</Button>
						<Button
							variant="ghost"
							size="icon-sm"
							aria-label="Edit {i.name}"
							onclick={() => edit(i)}
						>
							<Pencil />
						</Button>
						<Button
							variant="danger-ghost"
							size="icon-sm"
							aria-label="Remove {i.name}"
							onclick={() => remove(i)}
						>
							<Trash2 />
						</Button>
					</div>
				</li>
			{/each}
		</ul>
	{/if}
</Card>

<p class="text-sm text-muted">
	The first one opens when a tablet starts. Passwords and tokens stay on the dashboard server; the
	tablets never see them.
</p>

<Dialog
	bind:open
	title={draft?.id
		? `Edit ${draft.name}`
		: draft
			? `Connect ${INTEGRATIONS[draft.provider].label}`
			: 'Add integration'}
	description={draft ? undefined : 'What do you want to connect?'}
	size="md"
>
	{#if !draft}
		<div class="grid gap-2">
			{#each INTEGRATION_PROVIDERS as provider (provider)}
				{@const t = INTEGRATIONS[provider]}
				{@const Icon = iconFor(t.icon)}
				<button
					class="flex items-center gap-3 rounded-2xl border border-line p-3 text-left transition-colors hover:border-muted hover:bg-raised"
					onclick={() => pick(provider)}
				>
					<span
						class="grid size-10 shrink-0 place-items-center rounded-xl bg-primary/15 text-primary"
					>
						<Icon class="size-5" />
					</span>
					<span class="grid gap-0.5">
						<span class="font-medium">{t.label}</span>
						<span class="text-sm text-muted">{t.description}</span>
					</span>
				</button>
			{/each}
		</div>
	{:else}
		<form id="integration-form" class="grid gap-4" onsubmit={save}>
			<Field label="Name" for="int-name" hint="Shown in the dock.">
				<Input id="int-name" bind:value={draft.name} maxlength={40} required />
			</Field>
			{#each fields as f (f.key)}
				{@const keeps = f.secret && draft.secretsSet.includes(f.key)}
				<Field
					label={f.optional ? `${f.label} (optional)` : f.label}
					for="int-{f.key}"
					hint={keeps ? 'Saved. Leave empty to keep it.' : f.hint}
				>
					{#if f.options}
						<Select id="int-{f.key}" options={f.options} bind:value={draft.config[f.key]} />
					{:else}
						<Input
							id="int-{f.key}"
							type={f.secret ? 'password' : f.kind === 'url' ? 'url' : 'text'}
							mono={f.kind === 'url' || f.secret}
							autocomplete="off"
							placeholder={keeps ? '••••••••' : f.placeholder}
							required={!f.optional && !keeps}
							bind:value={draft.config[f.key]}
						/>
					{/if}
					{#if f.permissions?.length}
						<div class="grid gap-1 rounded-2xl border border-line p-2.5 text-xs">
							<p class="font-medium">Required permissions</p>
							<ul class="grid gap-1">
								{#each f.permissions as p (p.name)}
									<li class="flex flex-wrap items-baseline gap-x-2">
										<code class="rounded bg-raised px-1.5 py-0.5 font-mono">{p.name}</code>
										<span class="text-muted">{p.why}</span>
									</li>
								{/each}
							</ul>
						</div>
					{/if}
				</Field>
			{/each}
			<fieldset class="grid gap-1.5">
				<legend class="mb-1.5 text-sm font-medium">Icon</legend>
				<div class="grid grid-cols-8 gap-1.5 max-sm:grid-cols-6">
					{#each ICON_KEYS as key (key)}
						{@const Icon = ICONS[key].icon}
						<label class="cursor-pointer" title={ICONS[key].label}>
							<input class="peer sr-only" type="radio" value={key} bind:group={draft.icon} />
							<span
								class="grid aspect-square place-items-center rounded-xl border border-transparent text-muted transition-colors peer-checked:border-primary peer-checked:bg-primary/15 peer-checked:text-primary peer-focus-visible:ring-2 peer-focus-visible:ring-ring/50 hover:bg-raised hover:text-fg"
							>
								<Icon class="size-5" />
								<span class="sr-only">{ICONS[key].label}</span>
							</span>
						</label>
					{/each}
				</div>
			</fieldset>
		</form>
	{/if}
	{#snippet footer()}
		{#if status}
			<p
				class={[
					'flex w-full items-start gap-2 rounded-xl px-3 py-2 text-sm',
					status.ok ? 'bg-success/10 text-success' : 'bg-danger/10 text-danger'
				]}
				role="status"
			>
				{#if status.ok}<CircleCheck class="mt-0.5 size-4 shrink-0" />{/if}
				{status.text}
			</p>
		{/if}
		{#if draft && !draft.id}
			<Button variant="ghost" class="mr-auto" onclick={() => (draft = null)}>
				<ChevronLeft />Back
			</Button>
		{/if}
		{#if draft}
			<Button variant="outline" onclick={test} loading={busy === 'test'} disabled={!!busy}>
				Test connection
			</Button>
			<Button
				variant="primary"
				type="submit"
				form="integration-form"
				loading={busy === 'save'}
				disabled={!!busy}
			>
				{draft.id ? 'Save' : 'Connect'}
			</Button>
		{:else}
			<Button variant="ghost" onclick={() => (open = false)}>Cancel</Button>
		{/if}
	{/snippet}
</Dialog>
