<script lang="ts">
	import { onMount } from 'svelte';
	import { page } from '$app/state';
	import { replaceState, invalidateAll } from '$app/navigation';
	import { FileText, NotebookPen, Clock, CirclePlay, WifiOff, Inbox } from 'lucide-svelte';
	import { setPageTitle } from '$lib/stores/uiStore';
	import { addRecent, attempts, bestScores } from '$lib/stores/progress';
	import { openExternal } from '$lib/telegram';
	import { courseLottie, courseMeta, examTypeLabel } from '$lib/courseMeta';
	import CourseIcon from '$lib/ui/CourseIcon.svelte';
	import SegmentedTabs from '$lib/ui/SegmentedTabs.svelte';
	import Chips from '$lib/ui/Chips.svelte';
	import ListGroup from '$lib/ui/ListGroup.svelte';
	import ListRow from '$lib/ui/ListRow.svelte';
	import Skeleton from '$lib/ui/Skeleton.svelte';
	import EmptyState from '$lib/ui/EmptyState.svelte';
	import ScoreBadge from '$lib/ui/ScoreBadge.svelte';
	import Button from '$lib/ui/Button.svelte';
	import Lottie from '../../../components/Lottie.svelte';
	import type { Resource } from '../../../types/types';

	let { data } = $props();

	const name = $derived(data.course?.name ?? 'Course');
	const TABS = ['modules', 'notes', 'videos', 'exams'] as const;
	type Tab = (typeof TABS)[number];

	const initialTab = page.url.searchParams.get('tab') as Tab | null;
	let tab = $state<Tab>(initialTab && TABS.includes(initialTab) ? initialTab : 'modules');
	let examFilter = $state('all');
	const best = $derived(bestScores($attempts));

	onMount(() => {
		setPageTitle(name);
		if (data.course) addRecent({ key: `course:${data.courseId}`, kind: 'course', title: name, href: `/course/${data.courseId}`, courseId: data.courseId });
	});

	function changeTab(v: string) {
		replaceState(`?tab=${v}`, page.state);
	}

	const byType = (list: Resource[], t: string) => list.filter((r) => r.type === t);
	const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? '' : 's'}`;

	function openDoc(r: Resource) {
		addRecent({
			key: `${r.type}:${r.id}`,
			kind: r.type === 'module' ? 'module' : 'shortNote',
			title: r.title,
			subtitle: name,
			url: r.url,
			courseId: data.courseId
		});
		openExternal(r.url);
	}
</script>

<svelte:head><title>{name} · FreshHub</title></svelte:head>

<!-- Course header -->
<section class="flex items-center gap-4 pt-2 pb-5">
	{#if courseLottie(name)}
		<div class="subject-disc grid h-[72px] w-[72px] shrink-0 place-items-center" style="--h: {courseMeta(name).hue}">
			<!-- Plays once on open (not looping) to keep low-end phones smooth -->
			<Lottie path={courseLottie(name)!} loop={false} rendererSettings={{ preserveAspectRatio: 'xMidYMid meet' }} className="h-14 w-14" />
		</div>
	{:else}
		<CourseIcon {name} size="xl" />
	{/if}
	<div class="min-w-0">
		<h1 class="text-2xl leading-tight font-bold tracking-tight">{name}</h1>
		{#await data.content}
			<Skeleton class="mt-2 h-4 w-48" />
		{:then c}
			<p class="mt-1 text-sm text-muted">
				{plural(byType(c.resources, 'module').length, 'module')} · {plural(byType(c.resources, 'shortNote').length, 'note')} ·
				{plural(byType(c.resources, 'video').length, 'video')} · {plural(c.exams.length, 'exam')}
			</p>
		{:catch}
			<p class="mt-1 text-sm text-muted">Freshman course</p>
		{/await}
	</div>
</section>

{#await data.content}
	<Skeleton class="mb-4 h-11 w-full rounded-xl" />
	<div class="space-y-px overflow-hidden rounded-card">
		{#each Array(5) as _}
			<div class="flex items-center gap-3 bg-surface px-4 py-3">
				<Skeleton class="h-10 w-10 rounded-xl" />
				<div class="flex-1 space-y-2"><Skeleton class="h-4 w-3/4" /><Skeleton class="h-3 w-1/3" /></div>
			</div>
		{/each}
	</div>
{:then c}
	{@const modules = byType(c.resources, 'module')}
	{@const notes = byType(c.resources, 'shortNote')}
	{@const videos = byType(c.resources, 'video')}
	{@const exams = c.exams.filter((e) => examFilter === 'all' || String(e.type).toLowerCase().startsWith(examFilter))}

	<div class="glass-bar sticky z-30 -mx-4 px-4 py-2" style="top: calc(var(--safe-top) + 3rem)">
		<SegmentedTabs
			bind:value={tab}
			onchange={changeTab}
			items={[
				{ value: 'modules', label: 'Modules', count: modules.length },
				{ value: 'notes', label: 'Notes', count: notes.length },
				{ value: 'videos', label: 'Videos', count: videos.length },
				{ value: 'exams', label: 'Exams', count: c.exams.length }
			]}
		/>
	</div>

	<div class="mt-3">
		{#if tab === 'modules' || tab === 'notes'}
			{@const docs = tab === 'modules' ? modules : notes}
			{#if docs.length === 0}
				<EmptyState icon={Inbox} title="No {tab} yet" message="Check back soon — new material is added regularly." />
			{:else}
				<ListGroup>
					{#each docs as r (r.id)}
						<ListRow title={r.title} subtitle="PDF · opens in browser" onclick={() => openDoc(r)}>
							{#snippet leading()}
								<div class="grid h-10 w-10 place-items-center rounded-xl {tab === 'modules' ? 'bg-accent-soft text-accent' : 'bg-warning/15 text-warning'}">
									{#if tab === 'modules'}<FileText class="h-5 w-5" />{:else}<NotebookPen class="h-5 w-5" />{/if}
								</div>
							{/snippet}
						</ListRow>
					{/each}
				</ListGroup>
			{/if}
		{:else if tab === 'videos'}
			{#if videos.length === 0}
				<EmptyState icon={CirclePlay} title="No videos yet" />
			{:else}
				<ul class="space-y-3">
					{#each videos as v (v.id)}
						<li>
							<a href="/course/{data.courseId}/video-player/{v.id}" class="pressable flex gap-3 rounded-card bg-surface p-2">
								<div class="relative h-[72px] w-32 shrink-0 overflow-hidden rounded-xl bg-surface-2">
									{#if v.thumbnail}
										<img src={v.thumbnail} alt="" loading="lazy" class="h-full w-full object-cover" />
									{/if}
									<CirclePlay class="absolute inset-0 m-auto h-8 w-8 text-white drop-shadow" />
								</div>
								<div class="min-w-0 py-1 pr-1">
									<p class="line-clamp-2 text-[15px] leading-snug font-medium">{v.title}</p>
									<p class="mt-1 text-[13px] text-muted">YouTube</p>
								</div>
							</a>
						</li>
					{/each}
				</ul>
			{/if}
		{:else}
			<Chips
				bind:value={examFilter}
				class="mb-3"
				items={[
					{ value: 'all', label: 'All' },
					{ value: 'mid', label: 'Midterm' },
					{ value: 'final', label: 'Final' }
				]}
			/>
			{#if exams.length === 0}
				<EmptyState icon={Inbox} title="No exams here yet" />
			{:else}
				<ListGroup>
					{#each exams as e (e.id)}
						<ListRow
							title={e.title}
							subtitle="{examTypeLabel(e.type)} · {e.duration} min"
							href="/course/{data.courseId}/exam/{e.id}"
						>
							{#snippet leading()}
								<div class="grid h-10 w-10 place-items-center rounded-xl bg-accent-soft text-accent">
									<Clock class="h-5 w-5" />
								</div>
							{/snippet}
							{#snippet trailing()}
								{#if best[e.id] !== undefined}<ScoreBadge score={best[e.id]} />{/if}
							{/snippet}
						</ListRow>
					{/each}
				</ListGroup>
			{/if}
		{/if}
	</div>
{:catch}
	<EmptyState icon={WifiOff} title="Couldn't load this course" message="Check your connection and try again.">
		{#snippet action()}
			<Button variant="secondary" onclick={() => invalidateAll()}>Try again</Button>
		{/snippet}
	</EmptyState>
{/await}
