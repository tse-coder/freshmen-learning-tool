<script lang="ts">
	import '../app.css';
	import { onMount, type Snippet } from 'svelte';
	import { page } from '$app/state';
	import { goto } from '$app/navigation';
	import { pageTitle } from '../lib/stores/uiStore';
	import '../lib/stores/themeStore';
	import { inTelegram, webApp, getBackInterceptor } from '../lib/telegram';
	import BottomNav from '../lib/ui/BottomNav.svelte';
	import AppBar from '../lib/ui/AppBar.svelte';
	import NavProgress from '../lib/ui/NavProgress.svelte';
	import GlassBackground from '../lib/ui/GlassBackground.svelte';

	let { children }: { children: Snippet } = $props();

	const ROOT_TABS = ['/', '/courses', '/exams', '/profile'];

	const path = $derived(page.url.pathname);
	const isAdmin = $derived(path.startsWith('/admin'));
	const isRootTab = $derived(ROOT_TABS.includes(path));
	// The exam screen draws its own chrome
	const isExam = $derived(/^\/course\/[^/]+\/exam\//.test(path));
	// First-run welcome screen: no tab bar, no app bar
	const isWelcome = $derived(path === '/welcome');
	const tg = inTelegram();

	function parentOf(p: string): string {
		const course = p.match(/^\/course\/([^/]+)/);
		if (course && p !== `/course/${course[1]}`) return `/course/${course[1]}`;
		if (course) return '/courses';
		return '/';
	}

	// SvelteKit stores an increasing index in history.state; if we're past the
	// entry the app opened on, going back stays inside the app.
	const historyIndex = () => Number(history.state?.['sveltekit:history'] ?? 0);
	let startIndex = 0;

	function goBack() {
		const intercept = getBackInterceptor();
		if (intercept) return intercept();
		if (historyIndex() > startIndex) history.back();
		else goto(parentOf(path), { replaceState: true });
	}

	// Telegram's native back button replaces our in-page one
	$effect(() => {
		if (!tg) return;
		const bb = webApp()!.BackButton;
		if (isRootTab || isAdmin || isWelcome) bb.hide();
		else bb.show();
	});

	onMount(() => {
		startIndex = historyIndex();
		const app = webApp();
		if (!app) return;
		app.ready();
		app.expand();
		if (tg) {
			app.disableVerticalSwipes?.();
			app.BackButton.onClick(goBack);
		}

		// Verify the Telegram user with the backend in the background
		const user = app.initDataUnsafe?.user;
		if (user) {
			Promise.all([import('../lib/stores/auth'), import('../lib/stores/avatar')]).then(([auth, avatar]) => {
				if (app.initData) {
					auth
						.loginWithTelegramInit(app.initData)
						.then((r) => {
							if (!r.ok) auth.setAuthenticatedFromTelegram(user);
						})
						.catch(() => auth.setAuthenticatedFromTelegram(user))
						// the photo endpoint needs the session, so load it after login
						.finally(() => avatar.loadAvatar());
				} else {
					auth.setAuthenticatedFromTelegram(user);
					avatar.loadAvatar();
				}
			});
		}
		return () => app.BackButton?.offClick?.(goBack);
	});
</script>

<NavProgress />

{#if isAdmin}
	{@render children()}
{:else}
	<GlassBackground />
	{#if !isRootTab && !isExam && !isWelcome}
		<AppBar title={$pageTitle} showBack={!tg} onback={goBack} />
	{/if}

	<main
		class="mx-auto max-w-2xl px-4 {isRootTab ? 'pb-nav' : isExam || isWelcome ? '' : 'pb-8'}"
		style={isRootTab || isWelcome ? 'padding-top: var(--safe-top)' : ''}
	>
		{@render children()}
	</main>

	{#if isRootTab}
		<BottomNav />
	{/if}
{/if}
