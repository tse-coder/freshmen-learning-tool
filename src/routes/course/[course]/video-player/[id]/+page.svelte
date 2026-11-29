<script lang="ts">
	import { Youtube } from 'svelte-youtube-lite';
	import { CirclePlay, VideoOff } from 'lucide-svelte';
	import { setPageTitle } from '$lib/stores/uiStore';
	import { addRecent } from '$lib/stores/progress';
	import EmptyState from '$lib/ui/EmptyState.svelte';

	let { data } = $props();

	$effect(() => {
		setPageTitle(data.courseName || 'Video');
		if (data.videoId) {
			addRecent({
				key: `video:${data.id}`,
				kind: 'video',
				title: data.title,
				subtitle: data.courseName,
				href: `/course/${data.courseId}/video-player/${data.id}`,
				courseId: data.courseId
			});
		}
	});
</script>

<svelte:head><title>{data.title} · FreshHub</title></svelte:head>

{#if data.videoId}
	<!-- Player stays at the top while scrolling the list -->
	<div class="sticky z-30 -mx-4 bg-bg pb-3" style="top: calc(var(--safe-top) + 3rem)">
		<div class="aspect-video w-full overflow-hidden bg-black sm:rounded-card">
			{#key data.videoId}
				<Youtube id={data.videoId} title={data.title} />
			{/key}
		</div>
	</div>
	<h1 class="text-lg leading-snug font-semibold">{data.title}</h1>
	{#if data.courseName}<p class="mt-1 text-sm text-muted">{data.courseName} · YouTube</p>{/if}
{:else}
	<EmptyState icon={VideoOff} title="Video not available" message="It may have been removed." />
{/if}

{#if data.upNext.length}
	<h2 class="mt-6 mb-3 text-base font-semibold">Up next</h2>
	<ul class="space-y-3">
		{#each data.upNext as v (v.id)}
			<li>
				<a
					href="/course/{data.courseId}/video-player/{v.id}"
					data-sveltekit-replacestate
					class="pressable flex gap-3 rounded-card bg-surface p-2"
				>
					<div class="relative h-[72px] w-32 shrink-0 overflow-hidden rounded-xl bg-surface-2">
						{#if v.thumbnail}<img src={v.thumbnail} alt="" loading="lazy" class="h-full w-full object-cover" />{/if}
						<CirclePlay class="absolute inset-0 m-auto h-8 w-8 text-white drop-shadow" />
					</div>
					<p class="line-clamp-3 min-w-0 py-1 pr-1 text-[15px] leading-snug font-medium">{v.title}</p>
				</a>
			</li>
		{/each}
	</ul>
{/if}
