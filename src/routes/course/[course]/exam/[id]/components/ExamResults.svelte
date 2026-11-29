<script lang="ts">
	import { CircleCheck, CircleX, CircleDashed, Timer, RotateCcw, ListChecks } from 'lucide-svelte';
	import Card from '$lib/ui/Card.svelte';
	import Button from '$lib/ui/Button.svelte';
	import type { ExamResult } from '$lib/stores/progress';

	interface Props {
		result: ExamResult;
		title: string;
		previousBest?: number;
		courseHref: string;
		onreview: () => void;
		onretake: () => void;
	}
	let { result, title, previousBest, courseHref, onreview, onretake }: Props = $props();

	const verdict = $derived(
		result.score >= 85 ? 'Excellent work!' : result.score >= 70 ? 'Great job!' : result.score >= 50 ? 'Good effort — keep practicing' : 'Keep going — review and try again'
	);
	const tone = $derived(result.score >= 80 ? 'text-success' : result.score >= 50 ? 'text-warning' : 'text-danger');
	const isNewBest = $derived(previousBest !== undefined && result.score > previousBest);

	// score ring
	const R = 52;
	const C = 2 * Math.PI * R;
	const dash = $derived((result.score / 100) * C);

	function fmt(s: number) {
		const m = Math.floor(s / 60);
		return m ? `${m}m ${s % 60}s` : `${s}s`;
	}
</script>

<div class="pt-8 pb-6 text-center">
	<div class="relative mx-auto h-36 w-36">
		<svg viewBox="0 0 120 120" class="h-full w-full -rotate-90">
			<circle cx="60" cy="60" r={R} fill="none" stroke="currentColor" stroke-width="10" class="text-surface-2" />
			<circle
				cx="60" cy="60" r={R} fill="none" stroke="currentColor" stroke-width="10" stroke-linecap="round"
				stroke-dasharray="{dash} {C}" stroke-opacity={result.score === 0 ? 0 : 1} class="{tone} transition-[stroke-dasharray] duration-700"
			/>
		</svg>
		<div class="absolute inset-0 flex flex-col items-center justify-center">
			<span class="text-4xl font-bold tabular-nums {tone}">{result.score}%</span>
			<span class="text-xs text-muted">{result.correct}/{result.total} correct</span>
		</div>
	</div>
	<h1 class="mt-4 text-2xl font-bold">{verdict}</h1>
	<p class="mt-1 text-sm text-muted">{title}</p>
	{#if isNewBest}
		<p class="mt-2 inline-block rounded-full bg-success/15 px-3 py-1 text-sm font-semibold text-success">New personal best 🎉</p>
	{:else if previousBest !== undefined}
		<p class="mt-2 text-sm text-muted">Your best: {previousBest}%</p>
	{/if}
</div>

<div class="grid grid-cols-2 gap-2">
	<Card class="flex items-center gap-3"><CircleCheck class="h-6 w-6 text-success" /><div><div class="text-lg font-bold tabular-nums">{result.correct}</div><div class="text-xs text-muted">Correct</div></div></Card>
	<Card class="flex items-center gap-3"><CircleX class="h-6 w-6 text-danger" /><div><div class="text-lg font-bold tabular-nums">{result.wrong}</div><div class="text-xs text-muted">Wrong</div></div></Card>
	<Card class="flex items-center gap-3"><CircleDashed class="h-6 w-6 text-muted" /><div><div class="text-lg font-bold tabular-nums">{result.skipped}</div><div class="text-xs text-muted">Skipped</div></div></Card>
	<Card class="flex items-center gap-3"><Timer class="h-6 w-6 text-accent" /><div><div class="text-lg font-bold tabular-nums">{fmt(result.durationSec)}</div><div class="text-xs text-muted">Time taken</div></div></Card>
</div>

<div class="mt-6 flex flex-col gap-2">
	<Button full size="lg" onclick={onreview}><ListChecks class="h-5 w-5" />Review answers</Button>
	<div class="grid grid-cols-2 gap-2">
		<Button variant="secondary" onclick={onretake}><RotateCcw class="h-4 w-4" />Retake</Button>
		<Button variant="secondary" href={courseHref}>Back to course</Button>
	</div>
</div>
