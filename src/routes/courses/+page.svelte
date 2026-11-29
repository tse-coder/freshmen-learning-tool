<script lang="ts">
	import { page } from '$app/state';
	import { invalidateAll } from '$app/navigation';
	import { SearchX, WifiOff } from 'lucide-svelte';
	import PageHeader from '$lib/ui/PageHeader.svelte';
	import SearchInput from '$lib/ui/SearchInput.svelte';
	import CourseIcon from '$lib/ui/CourseIcon.svelte';
	import Lottie from '../../components/Lottie.svelte';
	import { courseLottie, courseMeta } from '$lib/courseMeta';
	import EmptyState from '$lib/ui/EmptyState.svelte';
	import Button from '$lib/ui/Button.svelte';

	let { data } = $props();

	let query = $state(page.url.searchParams.get('q') ?? '');
	const filtered = $derived(
		data.courses.filter((c) => c.name.toLowerCase().includes(query.trim().toLowerCase()))
	);
</script>

<svelte:head><title>Courses · FreshHub</title></svelte:head>

<PageHeader title="Courses" subtitle={data.courses.length ? `${data.courses.length} freshman subjects` : undefined} />

<SearchInput bind:value={query} placeholder="Search courses" class="mb-4" />

{#if data.failed}
	<EmptyState icon={WifiOff} title="Couldn't load courses" message="Check your connection and try again.">
		{#snippet action()}
			<Button variant="secondary" onclick={() => invalidateAll()}>Try again</Button>
		{/snippet}
	</EmptyState>
{:else if filtered.length === 0}
	<EmptyState icon={SearchX} title="No courses found" message={`Nothing matches “${query}”.`} />
{:else}
	<ul class="grid grid-cols-1 gap-3 sm:grid-cols-2">
		{#each filtered as course (course.id)}
			{@const anim = courseLottie(course.name)}
			<li>
				<a
					href="/course/{course.id}"
					class="pressable relative flex min-h-32 items-center justify-between gap-3 overflow-hidden rounded-card bg-surface p-5 pb-12"
				>
					<div class="min-w-0">
						<h2 class="font-serif text-lg leading-snug font-semibold tracking-tight italic">{course.name}</h2>
						<ul class="mt-2 space-y-0.5 text-xs leading-snug">
							<li><span class="font-semibold text-accent">Modules:</span> <span class="text-muted">{course.modules ?? 0}</span></li>
							<li><span class="font-semibold text-accent">Notes:</span> <span class="text-muted">{course.notes ?? 0}</span></li>
							<li><span class="font-semibold text-accent">Videos:</span> <span class="text-muted">{course.videos ?? 0}</span></li>
							<li><span class="font-semibold text-accent">Exams:</span> <span class="text-muted">{course.exams ?? 0}</span></li>
						</ul>
					</div>

					{#if anim}
						<div class="subject-disc grid h-24 w-24 shrink-0 place-items-center" style="--h: {courseMeta(course.name).hue}">
							<Lottie
								path={anim}
								loop={true}
								playWhenVisible={true}
								rendererSettings={{ preserveAspectRatio: 'xMidYMid meet' }}
								className="h-20 w-20"
							/>
						</div>
					{:else}
						<CourseIcon name={course.name} size="xl" />
					{/if}

					<span
						class="absolute right-0 bottom-0 rounded-tl-xl bg-gradient-to-r from-blue-600 to-indigo-600 px-6 py-2 text-sm font-semibold text-white"
					>
						View Resources
					</span>
				</a>
			</li>
		{/each}
	</ul>
{/if}
