<script lang="ts">
	import { onMount } from 'svelte';
	import { goto } from '$app/navigation';
	import { FileText, NotebookPen, CirclePlay, ClipboardList, BookOpen, ArrowRight, Sparkles } from 'lucide-svelte';
	import { authUser } from '$lib/stores/auth';
	import { recents, attempts, summarize, type RecentItem } from '$lib/stores/progress';
	import { openExternal, webApp, setHeaderColor, syncChromeColors } from '$lib/telegram';
	import { theme } from '$lib/stores/themeStore';
	import SearchInput from '$lib/ui/SearchInput.svelte';
	import SectionHeader from '$lib/ui/SectionHeader.svelte';
	import CourseIcon from '$lib/ui/CourseIcon.svelte';
	import Lottie from '../components/Lottie.svelte';
	import { courseLottie, courseMeta } from '$lib/courseMeta';
	import ListGroup from '$lib/ui/ListGroup.svelte';
	import ListRow from '$lib/ui/ListRow.svelte';
	import ScoreBadge from '$lib/ui/ScoreBadge.svelte';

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

	// Match Telegram's header bar to the hero while on Home
	const HERO_TOP = { light: '#1a2452', dark: '#0f1633' };
	$effect(() => setHeaderColor(HERO_TOP[$theme]));
	onMount(() => () => syncChromeColors());

	const subjectOf = (item: RecentItem) => courseName(item.courseId) || item.subtitle || '';

	function open(item: RecentItem) {
		if (item.href) goto(item.href);
		else if (item.url) openExternal(item.url);
	}
</script>

<svelte:head><title>FreshHub</title></svelte:head>

<!-- Hero: own background; the content below meets it with large rounded corners -->
<section
	class="home-hero relative -mx-4 overflow-hidden px-5 text-white"
	style="margin-top: calc(-1 * var(--safe-top)); padding-top: calc(var(--safe-top) + 1.5rem)"
>
	<div class="hero-dots" aria-hidden="true"></div>

	<div class="relative flex items-center gap-3">
		{#if photo}
			<img src={photo} alt="" class="h-12 w-12 rounded-full object-cover ring-2 ring-white/25" />
		{:else}
			<div class="grid h-12 w-12 place-items-center rounded-full bg-white/15 text-lg font-bold ring-1 ring-white/25">
				{(firstName || 'F')[0]}
			</div>
		{/if}
		<div class="min-w-0">
			<p class="text-[13px] font-medium text-white/65">{greeting}</p>
			<h1 class="truncate text-[22px] leading-tight font-bold tracking-tight">
				{firstName ? `${firstName} 👋` : 'Welcome back 👋'}
			</h1>
		</div>
	</div>

	<p class="relative mt-4 text-[15px] text-white/75">What would you like to study today?</p>

	<SearchInput
		bind:value={query}
		variant="hero"
		placeholder="Search courses"
		onsubmit={(q) => goto(q.trim() ? `/courses?q=${encodeURIComponent(q.trim())}` : '/courses')}
		class="relative mt-3"
	/>

	{#if stats.taken > 0}
		<dl class="relative mt-4 grid grid-cols-3 divide-x divide-white/10 rounded-2xl border border-white/10 bg-white/[0.06] py-2.5 text-center">
			<div><dt class="text-[11px] text-white/60">Exams taken</dt><dd class="text-lg font-bold tabular-nums">{stats.taken}</dd></div>
			<div><dt class="text-[11px] text-white/60">Average</dt><dd class="text-lg font-bold tabular-nums">{stats.average}%</dd></div>
			<div><dt class="text-[11px] text-white/60">Best</dt><dd class="text-lg font-bold tabular-nums">{stats.best}%</dd></div>
		</dl>
	{/if}

	<!-- room above the rounded panel edge (the last 2.25rem is the curve) -->
	<div class="h-[3.25rem]"></div>
</section>

<!-- Continue where you left off -->
<section class="-mt-4 mb-6">
	{#if continueItem}
		{@const kind = KIND[continueItem.kind]}
		{@const subject = subjectOf(continueItem)}
		{@const anim = courseLottie(subject)}
		<h2 class="mb-2 px-1 text-lg font-semibold">Continue learning</h2>
		<button
			type="button"
			onclick={() => open(continueItem)}
			class="pressable flex w-full items-center gap-3.5 rounded-card bg-surface p-3.5 text-left"
		>
			{#if anim}
				<div class="subject-disc grid h-14 w-14 shrink-0 place-items-center" style="--h: {courseMeta(subject).hue}">
					<Lottie path={anim} loop={false} rendererSettings={{ preserveAspectRatio: 'xMidYMid meet' }} className="h-11 w-11" />
				</div>
			{:else}
				<div class="grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-surface-2 text-muted">
					<kind.icon class="h-6 w-6" />
				</div>
			{/if}
			<div class="min-w-0 flex-1">
				<p class="text-[11px] font-semibold tracking-wider text-muted uppercase">
					<kind.icon class="-mt-0.5 mr-1 inline h-3.5 w-3.5" />{kind.label}{subject ? ` · ${subject}` : ''}
				</p>
				<p class="mt-0.5 line-clamp-2 text-[15px] leading-snug font-semibold">{continueItem.title}</p>
			</div>
			<span class="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-surface-2 text-fg">
				<ArrowRight class="h-5 w-5" />
			</span>
		</button>
	{:else}
		<a href="/courses" class="pressable flex items-center gap-3.5 rounded-card bg-surface p-3.5">
			<div class="grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-surface-2 text-muted">
				<Sparkles class="h-6 w-6" />
			</div>
			<div class="min-w-0 flex-1">
				<p class="text-[15px] font-semibold">Start studying</p>
				<p class="text-[13px] text-muted">Pick a course — your progress will show up here.</p>
			</div>
			<span class="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-surface-2 text-fg">
				<ArrowRight class="h-5 w-5" />
			</span>
		</a>
	{/if}
</section>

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
						<div class="subject-disc grid h-16 w-16 place-items-center self-center" style="--h: {courseMeta(c.name).hue}">
							<Lottie
								path={anim}
								loop={true}
								playWhenVisible={true}
								rendererSettings={{ preserveAspectRatio: 'xMidYMid meet' }}
								className="h-13 w-13"
							/>
						</div>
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

<style>
	/* Deep navy-indigo, same blue family as the rest of the app */
	.home-hero {
		background:
			radial-gradient(70% 55% at 92% 0%, hsl(222 95% 66% / 0.32), transparent 70%),
			radial-gradient(60% 50% at 0% 100%, hsl(232 80% 60% / 0.18), transparent 70%),
			linear-gradient(165deg, hsl(229 52% 21%) 0%, hsl(226 58% 30%) 100%);
		/* The content below should look like a panel with large rounded top
		   corners (flat in the middle). Mask the hero: keep everything above the
		   last --r pixels, and in that bottom strip keep only the two corner
		   pieces outside the quarter circles. A mask keeps what's behind visible. */
		--r: 2.25rem;
		-webkit-mask:
			linear-gradient(#000 0 0) top / 100% calc(100% - var(--r)) no-repeat,
			radial-gradient(circle at 100% 100%, transparent calc(var(--r) - 0.5px), #000 var(--r)) left bottom / var(--r) var(--r) no-repeat,
			radial-gradient(circle at 0 100%, transparent calc(var(--r) - 0.5px), #000 var(--r)) right bottom / var(--r) var(--r) no-repeat;
		mask:
			linear-gradient(#000 0 0) top / 100% calc(100% - var(--r)) no-repeat,
			radial-gradient(circle at 100% 100%, transparent calc(var(--r) - 0.5px), #000 var(--r)) left bottom / var(--r) var(--r) no-repeat,
			radial-gradient(circle at 0 100%, transparent calc(var(--r) - 0.5px), #000 var(--r)) right bottom / var(--r) var(--r) no-repeat;
	}
	:global(.dark) .home-hero {
		background:
			radial-gradient(70% 55% at 92% 0%, hsl(222 90% 58% / 0.24), transparent 70%),
			radial-gradient(60% 50% at 0% 100%, hsl(232 70% 50% / 0.14), transparent 70%),
			linear-gradient(165deg, hsl(229 50% 13%) 0%, hsl(226 52% 21%) 100%);
	}
	/* Fine dot texture that fades out towards the curve */
	.hero-dots {
		position: absolute;
		inset: 0;
		background-image: radial-gradient(rgb(255 255 255 / 0.09) 1px, transparent 1.4px);
		background-size: 18px 18px;
		-webkit-mask-image: linear-gradient(to bottom, #000 0%, transparent 85%);
		mask-image: linear-gradient(to bottom, #000 0%, transparent 85%);
	}
</style>
