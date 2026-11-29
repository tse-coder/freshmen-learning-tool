<script lang="ts">
	import { page } from '$app/state';
	import { House, BookOpen, ClipboardList, User } from 'lucide-svelte';
	import { haptic } from '../telegram';

	const tabs = [
		{ href: '/', label: 'Home', icon: House },
		{ href: '/courses', label: 'Courses', icon: BookOpen },
		{ href: '/exams', label: 'Exams', icon: ClipboardList },
		{ href: '/profile', label: 'Profile', icon: User }
	];

	const active = $derived(
		tabs.find((t) => (t.href === '/' ? page.url.pathname === '/' : page.url.pathname.startsWith(t.href)))?.href
	);
</script>

<nav
	aria-label="Main"
	class="fixed inset-x-0 bottom-0 z-50 border-t border-line bg-surface/90 backdrop-blur-md"
	style="padding-bottom: var(--safe-bottom)"
>
	<div class="mx-auto grid h-[var(--nav-h)] max-w-lg grid-cols-4">
		{#each tabs as tab (tab.href)}
			{@const isActive = active === tab.href}
			<a
				href={tab.href}
				aria-current={isActive ? 'page' : undefined}
				onclick={() => !isActive && haptic.select()}
				class="flex flex-col items-center justify-center gap-0.5 text-[11px] font-medium transition-colors
					{isActive ? 'text-accent' : 'text-muted'}"
			>
				<tab.icon class="h-6 w-6" strokeWidth={isActive ? 2.25 : 1.75} />
				{tab.label}
			</a>
		{/each}
	</div>
</nav>
