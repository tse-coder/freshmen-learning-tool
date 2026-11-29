<script lang="ts">
	import { Clock, ListChecks, Flag, Zap, History, RotateCcw, ChevronLeft } from 'lucide-svelte';
	import { inTelegram } from '$lib/telegram';
	import { examTypeLabel } from '$lib/courseMeta';
	import type { ExamSession } from '$lib/stores/progress';
	import CourseIcon from '$lib/ui/CourseIcon.svelte';
	import Card from '$lib/ui/Card.svelte';
	import Button from '$lib/ui/Button.svelte';
	import MainButton from '$lib/ui/MainButton.svelte';
	import ScoreBadge from '$lib/ui/ScoreBadge.svelte';

	interface Props {
		exam: { title: string; description?: string; duration: number; type?: string };
		courseName: string;
		courseHref: string;
		questionCount: number;
		bestScore?: number;
		attemptCount: number;
		session: ExamSession | null;
		onstart: () => void;
		onresume: () => void;
	}
	let { exam, courseName, courseHref, questionCount, bestScore, attemptCount, session, onstart, onresume }: Props =
		$props();

	const now = Date.now();
	const resumable = $derived(session && session.endsAt > now);
	const expired = $derived(session && session.endsAt <= now);
	const answered = $derived(session ? Object.keys(session.answers).length : 0);
	const minsLeft = $derived(session ? Math.max(0, Math.ceil((session.endsAt - now) / 60000)) : 0);
</script>

<div class="pt-3" style="padding-top: calc(var(--safe-top) + 0.75rem)">
	{#if !inTelegram()}
		<a href={courseHref} class="-ml-1 mb-3 inline-flex items-center gap-0.5 text-[15px] font-medium text-accent">
			<ChevronLeft class="h-5 w-5" />{courseName || 'Back'}
		</a>
	{/if}
	<div class="flex items-center gap-3">
		<CourseIcon name={courseName} size="lg" />
		<div class="min-w-0">
			<p class="text-sm text-muted">{courseName} · {examTypeLabel(exam.type)}</p>
			<h1 class="text-xl leading-snug font-bold">{exam.title}</h1>
		</div>
	</div>

	<div class="mt-5 grid grid-cols-3 gap-2">
		<Card class="text-center">
			<Clock class="mx-auto mb-1 h-5 w-5 text-accent" />
			<div class="text-lg font-bold tabular-nums">{exam.duration}</div>
			<div class="text-xs text-muted">minutes</div>
		</Card>
		<Card class="text-center">
			<ListChecks class="mx-auto mb-1 h-5 w-5 text-accent" />
			<div class="text-lg font-bold tabular-nums">{questionCount}</div>
			<div class="text-xs text-muted">questions</div>
		</Card>
		<Card class="text-center">
			<History class="mx-auto mb-1 h-5 w-5 text-accent" />
			<div class="text-lg font-bold tabular-nums">{bestScore !== undefined ? `${bestScore}%` : '—'}</div>
			<div class="text-xs text-muted">{attemptCount ? `best of ${attemptCount}` : 'not taken'}</div>
		</Card>
	</div>

	{#if resumable}
		<Card class="mt-4 border border-accent/30 bg-accent-soft">
			<p class="font-semibold">You have this exam in progress</p>
			<p class="mt-0.5 text-sm text-muted">{answered} of {questionCount} answered · about {minsLeft} min left</p>
			<div class="mt-3 flex gap-2">
				<Button size="sm" variant="secondary" onclick={onstart}><RotateCcw class="h-4 w-4" />Start over</Button>
			</div>
		</Card>
	{:else if expired}
		<Card class="mt-4 border border-warning/30 bg-warning/10">
			<p class="font-semibold">Time ran out on your last attempt</p>
			<p class="mt-0.5 text-sm text-muted">{answered} of {questionCount} answered.</p>
			<div class="mt-3"><Button size="sm" onclick={onresume}>See results</Button></div>
		</Card>
	{/if}

	<h2 class="mt-6 mb-2 px-1 text-[13px] font-medium tracking-wide text-muted uppercase">How it works</h2>
	<Card class="space-y-3 text-[15px]">
		<p class="flex gap-3"><Zap class="h-5 w-5 shrink-0 text-warning" />Each answer is checked instantly and then locked.</p>
		<p class="flex gap-3"><Clock class="h-5 w-5 shrink-0 text-accent" />The timer keeps running if you leave — you can resume later.</p>
		<p class="flex gap-3"><Flag class="h-5 w-5 shrink-0 text-danger" />Flag questions and jump around with the question grid.</p>
	</Card>

	{#if exam.description}
		<p class="mt-4 px-1 text-sm text-muted">{exam.description}</p>
	{/if}

	{#if questionCount > 0}
		<MainButton
			text={resumable ? 'Resume exam' : 'Start exam'}
			onclick={resumable ? onresume : onstart}
		/>
	{:else}
		<p class="mt-6 text-center text-sm text-muted">This exam has no questions yet.</p>
	{/if}
</div>
