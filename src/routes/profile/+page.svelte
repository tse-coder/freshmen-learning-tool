<script lang="ts">
	import { MessageSquare, Megaphone, Users, Shield, Trash2, Sun, Moon, Monitor, Send, Sparkles } from 'lucide-svelte';
	import { authUser, authHeaders } from '$lib/stores/auth';
	import { themePref, setThemePref, stylePref, setStylePref, type ThemePref } from '$lib/stores/themeStore';
	import { attempts, recents, summarize, activeDays, clearAllProgress } from '$lib/stores/progress';
	import { webApp, inTelegram, openTelegramLink, haptic } from '$lib/telegram';
	import PageHeader from '$lib/ui/PageHeader.svelte';
	import Card from '$lib/ui/Card.svelte';
	import ListGroup from '$lib/ui/ListGroup.svelte';
	import ListRow from '$lib/ui/ListRow.svelte';
	import SegmentedTabs from '$lib/ui/SegmentedTabs.svelte';
	import BottomSheet from '$lib/ui/BottomSheet.svelte';
	import Button from '$lib/ui/Button.svelte';
	import Switch from '$lib/ui/Switch.svelte';

	const tgUser = webApp()?.initDataUnsafe?.user;
	const user = $derived($authUser ?? tgUser ?? null);
	const name = $derived(
		[user?.first_name, user?.last_name].filter(Boolean).join(' ') || user?.username || 'Student'
	);
	const stats = $derived(summarize($attempts));
	const days = $derived(activeDays([...$attempts, ...$recents]));

	// Theme
	let theme = $state<ThemePref>($themePref);
	let glassOn = $state($stylePref === 'glass');
	const THEME_ICON = { system: Monitor, light: Sun, dark: Moon };

	// Feedback sheet
	let feedbackOpen = $state(false);
	let fbTitle = $state('');
	let fbMessage = $state('');
	let fbSending = $state(false);
	let fbError = $state('');
	let fbSent = $state(false);

	async function sendFeedback() {
		fbSending = true;
		fbError = '';
		try {
			const res = await fetch('/api/feedback', {
				method: 'POST',
				credentials: 'include',
				headers: { 'Content-Type': 'application/json', ...authHeaders() },
				body: JSON.stringify({ title: fbTitle.trim() || 'Feedback', message: fbMessage.trim() })
			});
			const body = await res.json().catch(() => ({}));
			if (!res.ok) throw new Error(body.error || 'Failed to send feedback');
			fbSent = true;
			fbTitle = '';
			fbMessage = '';
			haptic.success();
		} catch (e) {
			fbError = (e as Error).message;
			haptic.error();
		} finally {
			fbSending = false;
		}
	}

	// Clear history
	let clearOpen = $state(false);
</script>

<svelte:head><title>Profile · FreshHub</title></svelte:head>

<PageHeader title="Profile" />

<Card class="mb-5 flex items-center gap-4">
	{#if user?.photo_url}
		<img src={user.photo_url} alt="" class="h-16 w-16 rounded-full object-cover" />
	{:else}
		<div class="grid h-16 w-16 place-items-center rounded-full bg-gradient-to-br from-blue-600 to-indigo-600 text-2xl font-bold text-white">
			{name[0]}
		</div>
	{/if}
	<div class="min-w-0">
		<p class="truncate text-lg font-semibold">{name}</p>
		{#if user?.username}<p class="text-sm text-muted">@{user.username}</p>{/if}
		{#if !user && !inTelegram()}
			<p class="text-sm text-muted">Open FreshHub from Telegram to sign in.</p>
		{/if}
	</div>
</Card>

<div class="mb-6 grid grid-cols-3 gap-2">
	<Card class="text-center"><div class="text-xl font-bold tabular-nums">{stats.taken}</div><div class="text-xs text-muted">Exams taken</div></Card>
	<Card class="text-center"><div class="text-xl font-bold tabular-nums">{stats.taken ? `${stats.average}%` : '—'}</div><div class="text-xs text-muted">Average</div></Card>
	<Card class="text-center"><div class="text-xl font-bold tabular-nums">{days}</div><div class="text-xs text-muted">Days active</div></Card>
</div>

<section class="mb-6">
	<h2 class="mb-2 px-4 text-[13px] font-medium tracking-wide text-muted uppercase">Appearance</h2>
	<Card>
		<SegmentedTabs
			bind:value={theme}
			onchange={(v) => setThemePref(v as ThemePref)}
			items={[
				{ value: 'system', label: inTelegram() ? 'Telegram' : 'System' },
				{ value: 'light', label: 'Light' },
				{ value: 'dark', label: 'Dark' }
			]}
		/>
		<p class="mt-2 flex items-center gap-1.5 px-1 text-xs text-muted">
			{#if theme === 'system'}{@const Icon = THEME_ICON.system}<Icon class="h-3.5 w-3.5" />Follows your {inTelegram() ? 'Telegram' : 'device'} theme{:else}Always {theme}{/if}
		</p>
		<div class="mt-4 flex items-center gap-3 border-t border-line pt-4">
			<div class="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-accent-soft text-accent">
				<Sparkles class="h-[18px] w-[18px]" />
			</div>
			<div class="min-w-0 flex-1">
				<p class="text-[15px] font-medium">Glass look</p>
				<p class="text-[13px] text-muted">
					{glassOn ? 'Frosted, translucent surfaces' : `Classic flat design${inTelegram() ? ' with your Telegram colours' : ''}`}
				</p>
			</div>
			<Switch bind:checked={glassOn} label="Glass look" onchange={(on) => setStylePref(on ? 'glass' : 'classic')} />
		</div>
	</Card>
</section>

<ListGroup title="Community" class="mb-6">
	<ListRow title="FreshHub channel" subtitle="News and new material" onclick={() => openTelegramLink('https://t.me/fresh_hub_channel')}>
		{#snippet leading()}<div class="grid h-9 w-9 place-items-center rounded-lg bg-accent-soft text-accent"><Megaphone class="h-[18px] w-[18px]" /></div>{/snippet}
	</ListRow>
	<ListRow title="Discussion group" subtitle="Ask questions, study together" onclick={() => openTelegramLink('https://t.me/+l7AmB_E3RkdjZTE0')}>
		{#snippet leading()}<div class="grid h-9 w-9 place-items-center rounded-lg bg-success/15 text-success"><Users class="h-[18px] w-[18px]" /></div>{/snippet}
	</ListRow>
	<ListRow title="Send feedback" subtitle="Report a problem or suggest something" onclick={() => { fbSent = false; feedbackOpen = true; }}>
		{#snippet leading()}<div class="grid h-9 w-9 place-items-center rounded-lg bg-warning/15 text-warning"><MessageSquare class="h-[18px] w-[18px]" /></div>{/snippet}
	</ListRow>
</ListGroup>

<ListGroup class="mb-6">
	{#if $authUser?.is_admin}
		<ListRow title="Admin dashboard" href="/admin">
			{#snippet leading()}<div class="grid h-9 w-9 place-items-center rounded-lg bg-surface-2 text-fg"><Shield class="h-[18px] w-[18px]" /></div>{/snippet}
		</ListRow>
	{/if}
	<ListRow title="Clear study history" danger onclick={() => (clearOpen = true)}>
		{#snippet leading()}<div class="grid h-9 w-9 place-items-center rounded-lg bg-danger/12 text-danger"><Trash2 class="h-[18px] w-[18px]" /></div>{/snippet}
	</ListRow>
</ListGroup>

<p class="text-center text-xs text-muted">FreshHub · made for freshman students</p>

<BottomSheet bind:open={feedbackOpen} title="Send feedback">
	{#if fbSent}
		<p class="py-6 text-center text-[15px]">✅ Thanks! We read every message.</p>
		<Button full variant="secondary" onclick={() => (feedbackOpen = false)}>Close</Button>
	{:else}
		<form
			class="space-y-3"
			onsubmit={(e) => {
				e.preventDefault();
				if (fbMessage.trim()) sendFeedback();
			}}
		>
			<input
				bind:value={fbTitle}
				maxlength="200"
				placeholder="Topic (optional)"
				class="h-11 w-full rounded-xl border-0 bg-surface-2 px-3 text-[15px] placeholder:text-muted focus:ring-2 focus:ring-accent"
			/>
			<textarea
				bind:value={fbMessage}
				rows="4"
				maxlength="5000"
				placeholder="What's on your mind?"
				class="w-full rounded-xl border-0 bg-surface-2 p-3 text-[15px] placeholder:text-muted focus:ring-2 focus:ring-accent"
			></textarea>
			{#if fbError}<p class="text-sm text-danger">{fbError}</p>{/if}
			<Button type="submit" full loading={fbSending} disabled={!fbMessage.trim()}><Send class="h-4 w-4" />Send</Button>
		</form>
	{/if}
</BottomSheet>

<BottomSheet bind:open={clearOpen} title="Clear study history?">
	<p class="text-[15px] text-muted">This removes your exam results, recently viewed items and saved exam progress on this device.</p>
	<div class="mt-5 flex flex-col gap-2">
		<Button full variant="danger" onclick={() => { clearAllProgress(); clearOpen = false; haptic.success(); }}>Clear history</Button>
		<Button full variant="secondary" onclick={() => (clearOpen = false)}>Cancel</Button>
	</div>
</BottomSheet>
