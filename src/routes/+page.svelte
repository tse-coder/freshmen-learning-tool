<script lang="ts">
	import { goto } from '$app/navigation';
	import { FileText, NotebookPen, CirclePlay, ClipboardList, BookOpen, ArrowRight, Sparkles } from 'lucide-svelte';
	import { authUser } from '$lib/stores/auth';
	import { recents, attempts, summarize, type RecentItem } from '$lib/stores/progress';
	import { openExternal, webApp } from '$lib/telegram';
	import SearchInput from '$lib/ui/SearchInput.svelte';
	import SectionHeader from '$lib/ui/SectionHeader.svelte';
	import CourseIcon from '$lib/ui/CourseIcon.svelte';
	import Lottie from '../components/Lottie.svelte';
	import { courseLottie } from '$lib/courseMeta';
	import ListGroup from '$lib/ui/ListGroup.svelte';
	import ListRow from '$lib/ui/ListRow.svelte';
	import ScoreBadge from '$lib/ui/ScoreBadge.svelte';
	import Card from '$lib/ui/Card.svelte';

	let { data } = $props();

	const tgUser = webApp()?.initDataUnsafe?.user;
	const firstName = $derived($authUser?.first_name ?? tgUser?.first_name ?? '');
	const photo = $derived($authUser?.photo_url ?? tgUser?.photo_url);

	const hour = new Date().getHours();
	const greeting = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening';

	let query = $state('');
	const stats = $derived(summarize($attempts));
	const continueItem = $derived($recents.find((r) => r.kind !== 'course') ?? $recents[0]);
	// Recently opened courses first, then the rest
	const homeCourses = $derived.by(() => {
		const recentIds = $recents.filter((r) => r.kind === 'course').map((r) => r.courseId);
		const ordered = [
			...recentIds.map((id) => data.courses.find((c) => c.id === id)).filter((c) => !!c),
			...data.courses
		];
		return ordered.filter((c, i) => ordered.findIndex((x) => x.id === c.id) === i).slice(0, 10);
	});
	const courseName = (id?: string) => data.courses.find((c) => c.id === id)?.name ?? '';

	const KIND = {
		module: { label: 'Module', icon: FileText },
		shortNote: { label: 'Short note', icon: NotebookPen },
		video: { label: 'Video', icon: CirclePlay },
		exam: { label: 'Exam', icon: ClipboardList },
		course: { label: 'Course', icon: BookOpen }
	} as const;

	function open(item: RecentItem) {
		if (item.href) goto(item.href);
		else if (item.url) openExternal(item.url);
	}
</script>

<svelte:head><title>FreshHub</title></svelte:head>

<!-- Greeting -->
<header class="flex items-center gap-3 pt-5 pb-4">
	{#if photo}
		<img src={photo} alt="" class="h-11 w-11 rounded-full object-cover" />
	{:else}
		<div class="grid h-11 w-11 place-items-center rounded-full bg-gradient-to-br from-blue-600 to-indigo-600 font-bold text-white">
			{(firstName || 'F')[0]}
		</div>
	{/if}
	<div class="min-w-0">
		<p class="text-sm text-muted">{greeting}</p>
		<h1 class="truncate text-xl font-bold">{firstName ? `${firstName} 👋` : 'Welcome back 👋'}</h1>
	</div>
</header>

<SearchInput
	bind:value={query}
	placeholder="Search courses"
	onsubmit={(q) => goto(q.trim() ? `/courses?q=${encodeURIComponent(q.trim())}` : '/courses')}
	class="mb-5"
/>

<!-- Continue where you left off -->
{#if continueItem}
	{@const kind = KIND[continueItem.kind]}
	<button
		type="button"
		onclick={() => open(continueItem)}
		class="pressable mb-6 flex w-full items-center gap-4 rounded-card bg-gradient-to-br from-blue-600 to-indigo-600 p-4 text-left text-white shadow-lg shadow-blue-600/20"
	>
		<div class="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-white/20">
			<kind.icon class="h-6 w-6" />
		</div>
		<div class="min-w-0 flex-1">
			<p class="text-xs font-medium tracking-wide uppercase opacity-80">Continue · {kind.label}</p>
			<p class="mt-0.5 line-clamp-2 leading-snug font-semibold">{continueItem.title}</p>
			{#if continueItem.subtitle}<p class="mt-0.5 truncate text-sm opacity-80">{continueItem.subtitle}</p>{/if}
		</div>
		<ArrowRight class="h-5 w-5 shrink-0" />
	</button>
{:else}
	<Card class="mb-6 flex items-center gap-4">
		<div class="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-accent-soft text-accent">
			<Sparkles class="h-6 w-6" />
		</div>
		<div class="min-w-0 flex-1">
			<p class="font-semibold">Start studying</p>
			<p class="text-sm text-muted">Pick a course — your progress will show up here.</p>
		</div>
		<a href="/courses" class="text-sm font-semibold text-accent">Browse</a>
	</Card>
{/if}

<!-- Stats -->
{#if stats.taken > 0}
	<div class="mb-6 grid grid-cols-3 gap-2">
		<Card class="text-center"><div class="text-xl font-bold tabular-nums">{stats.taken}</div><div class="text-xs text-muted">Exams taken</div></Card>
		<Card class="text-center"><div class="text-xl font-bold tabular-nums">{stats.average}%</div><div class="text-xs text-muted">Average</div></Card>
		<Card class="text-center"><div class="text-xl font-bold tabular-nums">{stats.best}%</div><div class="text-xs text-muted">Best</div></Card>
	</div>
{/if}

<!-- Courses -->
{#if data.courses.length}
	<section class="mb-6">
		<SectionHeader title="Courses" href="/courses" />
		<div class="no-scrollbar -mx-4 flex gap-3 overflow-x-auto px-4 pb-1">
			{#each homeCourses as c (c.id)}
				{@const anim = courseLottie(c.name)}
				<a href="/course/{c.id}" class="pressable flex w-32 shrink-0 flex-col gap-2 rounded-card bg-surface p-3">
					{#if anim}
						<!-- Same animations as the Courses page; paused while scrolled out of view -->
						<Lottie
							path={anim}
							loop={true}
							playWhenVisible={true}
							rendererSettings={{ preserveAspectRatio: 'xMidYMid meet' }}
							className="h-16 w-16 self-center"
						/>
					{:else}
						<CourseIcon name={c.name} size="md" />
					{/if}
					<span class="line-clamp-2 text-sm leading-tight font-semibold">{c.name}</span>
				</a>
			{/each}
		</div>
	</section>
{/if}

<!-- Recent results -->
{#if $attempts.length}
	<ListGroup title="Recent results" class="mb-6">
		{#each $attempts.slice(0, 3) as a (a.at)}
			<ListRow title={a.examTitle} subtitle={courseName(a.courseId)} href="/course/{a.courseId}/exam/{a.examId}">
				{#snippet trailing()}<ScoreBadge score={a.score} />{/snippet}
			</ListRow>
		{/each}
	</ListGroup>
{/if}

<!-- Recently viewed -->
{#if $recents.length > 1}
	<ListGroup title="Recently viewed">
		{#each $recents.filter((r) => r !== continueItem).slice(0, 4) as r (r.key)}
			{@const kind = KIND[r.kind]}
			<ListRow title={r.title} subtitle="{kind.label}{r.subtitle ? ` · ${r.subtitle}` : ''}" onclick={() => open(r)}>
				{#snippet leading()}
					<div class="grid h-9 w-9 place-items-center rounded-lg bg-surface-2 text-muted"><kind.icon class="h-[18px] w-[18px]" /></div>
				{/snippet}
			</ListRow>
		{/each}
	</ListGroup>
{/if}
