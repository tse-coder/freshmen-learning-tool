<script lang="ts">
	import { invalidateAll } from '$app/navigation';
	import { SearchX, WifiOff } from 'lucide-svelte';
	import { attempts, bestScores } from '$lib/stores/progress';
	import { examTypeLabel } from '$lib/courseMeta';
	import PageHeader from '$lib/ui/PageHeader.svelte';
	import SearchInput from '$lib/ui/SearchInput.svelte';
	import Chips from '$lib/ui/Chips.svelte';
	import SegmentedTabs from '$lib/ui/SegmentedTabs.svelte';
	import ListGroup from '$lib/ui/ListGroup.svelte';
	import ListRow from '$lib/ui/ListRow.svelte';
	import CourseIcon from '$lib/ui/CourseIcon.svelte';
	import ScoreBadge from '$lib/ui/ScoreBadge.svelte';
	import Skeleton from '$lib/ui/Skeleton.svelte';
	import EmptyState from '$lib/ui/EmptyState.svelte';
	import Button from '$lib/ui/Button.svelte';
	import type { Course, ExamResource } from '../../types/types';

	let { data } = $props();

	let query = $state('');
	let type = $state('all');
	let course = $state('all');
	let status = $state('all');
	const best = $derived(bestScores($attempts));

	function filter(exams: ExamResource[]) {
		const q = query.trim().toLowerCase();
		return exams.filter(
			(e) =>
				(type === 'all' || String(e.type).toLowerCase().startsWith(type)) &&
				(course === 'all' || e.course_id === course) &&
				(status === 'all' || (status === 'done') === (best[e.id] !== undefined)) &&
				(!q || e.title.toLowerCase().includes(q))
		);
	}

	function groupByCourse(exams: ExamResource[], courses: Course[]) {
		return courses
			.map((c) => ({ course: c, exams: exams.filter((e) => e.course_id === c.id) }))
			.filter((g) => g.exams.length);
	}
</script>

<svelte:head><title>Exams · FreshHub</title></svelte:head>

{#await data.content}
	<PageHeader title="Exams" />
	<Skeleton class="mb-3 h-11 w-full rounded-xl" />
	<Skeleton class="mb-4 h-11 w-full rounded-xl" />
	{#each Array(6) as _}
		<Skeleton class="mb-2 h-16 w-full rounded-card" />
	{/each}
{:then { exams, courses }}
	{@const shown = filter(exams)}
	<PageHeader title="Exams" subtitle="{exams.length} past exams · {Object.keys(best).length} practiced" />

	<SearchInput bind:value={query} placeholder="Search exams" class="mb-3" />
	<SegmentedTabs
		bind:value={status}
		class="mb-3"
		items={[
			{ value: 'all', label: 'All' },
			{ value: 'todo', label: 'Not taken' },
			{ value: 'done', label: 'Practiced' }
		]}
	/>
	<Chips
		bind:value={type}
		class="mb-2"
		items={[
			{ value: 'all', label: 'Mid & Final' },
			{ value: 'mid', label: 'Midterm' },
			{ value: 'final', label: 'Final' }
		]}
	/>
	<Chips
		bind:value={course}
		class="mb-4"
		items={[{ value: 'all', label: 'All courses' }, ...courses.map((c) => ({ value: c.id, label: c.name }))]}
	/>

	{#if shown.length === 0}
		<EmptyState icon={SearchX} title="No exams match" message="Try another course or filter." />
	{:else}
		<div class="space-y-5">
			{#each groupByCourse(shown, courses) as g (g.course.id)}
				<ListGroup title="{g.course.name} · {g.exams.length}">
					{#each g.exams as e (e.id)}
						<ListRow title={e.title} subtitle="{examTypeLabel(e.type)} · {e.duration} min" href="/course/{g.course.id}/exam/{e.id}">
							{#snippet leading()}<CourseIcon name={g.course.name} size="sm" />{/snippet}
							{#snippet trailing()}
								{#if best[e.id] !== undefined}<ScoreBadge score={best[e.id]} />{/if}
							{/snippet}
						</ListRow>
					{/each}
				</ListGroup>
			{/each}
		</div>
	{/if}
{:catch}
	<PageHeader title="Exams" />
	<EmptyState icon={WifiOff} title="Couldn't load exams" message="Check your connection and try again.">
		{#snippet action()}<Button variant="secondary" onclick={() => invalidateAll()}>Try again</Button>{/snippet}
	</EmptyState>
{/await}
