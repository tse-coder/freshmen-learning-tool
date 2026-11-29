<script lang="ts">
	import { onMount } from 'svelte';
	import { X, LayoutGrid, Timer, ChevronLeft, ChevronRight } from 'lucide-svelte';
	import { haptic, interceptBack } from '$lib/telegram';
	import ProgressBar from '$lib/ui/ProgressBar.svelte';
	import BottomSheet from '$lib/ui/BottomSheet.svelte';
	import Button from '$lib/ui/Button.svelte';
	import QuestionView from './QuestionView.svelte';
	import QuestionGrid from './QuestionGrid.svelte';
	import type { ExamQuestion } from '../../../../../../types/types';

	interface Props {
		questions: ExamQuestion[];
		answers: Record<string, string>;
		flagged: string[];
		index: number;
		endsAt: number;
		onanswer: (id: string, value: string) => void;
		ontoggleflag: (id: string) => void;
		onnavigate: (index: number) => void;
		onsubmit: () => void;
		onleave: () => void;
	}
	let { questions, answers, flagged, index, endsAt, onanswer, ontoggleflag, onnavigate, onsubmit, onleave }: Props =
		$props();

	let now = $state(Date.now());
	let gridOpen = $state(false);
	let submitOpen = $state(false);
	let leaveOpen = $state(false);
	let timeUpFired = false;

	const total = $derived(questions.length);
	const q = $derived(questions[index]);
	const answeredCount = $derived(questions.filter((x) => answers[x.id]).length);
	const unanswered = $derived(total - answeredCount);
	const remaining = $derived(Math.max(0, Math.ceil((endsAt - now) / 1000)));
	const isLast = $derived(index === total - 1);
	const timerTone = $derived(remaining <= 60 ? 'bg-danger/15 text-danger' : remaining <= 300 ? 'bg-warning/15 text-warning' : 'bg-surface text-fg');

	function fmt(s: number) {
		const h = Math.floor(s / 3600);
		const m = Math.floor((s % 3600) / 60);
		const sec = String(s % 60).padStart(2, '0');
		return h ? `${h}:${String(m).padStart(2, '0')}:${sec}` : `${m}:${sec}`;
	}

	onMount(() => {
		const t = setInterval(() => (now = Date.now()), 500);
		const unintercept = interceptBack(() => (leaveOpen = true));
		return () => {
			clearInterval(t);
			unintercept();
		};
	});

	$effect(() => {
		if (remaining === 0 && !timeUpFired) {
			timeUpFired = true;
			haptic.warning();
			onsubmit();
		}
	});

	function answer(value: string) {
		onanswer(q.id, value);
	}

	function next() {
		if (isLast) {
			if (unanswered > 0) submitOpen = true;
			else onsubmit();
			return;
		}
		haptic.select();
		onnavigate(index + 1);
	}

	function prev() {
		if (index > 0) {
			haptic.select();
			onnavigate(index - 1);
		}
	}
</script>

<div class="flex min-h-screen flex-col">
	<!-- Top bar -->
	<header class="sticky top-0 z-40 -mx-4 bg-bg/90 px-4 pb-3 backdrop-blur-md" style="padding-top: calc(var(--safe-top) + 0.5rem)">
		<div class="flex items-center gap-2">
			<button type="button" aria-label="Leave exam" onclick={() => (leaveOpen = true)} class="grid h-10 w-10 place-items-center rounded-full bg-surface text-muted">
				<X class="h-5 w-5" />
			</button>
			<div class="flex h-10 items-center gap-1.5 rounded-full px-3 text-sm font-semibold tabular-nums transition-colors {timerTone}" aria-label="Time left">
				<Timer class="h-4 w-4" />{fmt(remaining)}
			</div>
			<div class="ml-auto text-sm font-semibold text-muted tabular-nums">{index + 1} / {total}</div>
			<button type="button" aria-label="All questions" onclick={() => (gridOpen = true)} class="grid h-10 w-10 place-items-center rounded-full bg-surface text-fg">
				<LayoutGrid class="h-5 w-5" />
			</button>
		</div>
		<ProgressBar value={answeredCount / Math.max(1, total)} class="mt-3" />
	</header>

	<!-- Question -->
	<div class="flex-1 pt-2 pb-28">
		{#key q.id}
			<QuestionView
				question={q}
				number={index + 1}
				answer={answers[q.id]}
				flagged={flagged.includes(q.id)}
				onanswer={answer}
				ontoggleflag={() => ontoggleflag(q.id)}
			/>
		{/key}
	</div>

	<!-- Bottom bar (thumb zone) -->
	<div class="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-surface/95 px-4 pt-3 backdrop-blur-md" style="padding-bottom: calc(var(--safe-bottom) + 0.75rem)">
		<div class="mx-auto flex max-w-2xl gap-3">
			<Button variant="secondary" size="lg" class="w-28" disabled={index === 0} onclick={prev}>
				<ChevronLeft class="h-5 w-5" />Back
			</Button>
			<Button size="lg" class="flex-1" onclick={next}>
				{#if isLast}Submit{:else}Next<ChevronRight class="h-5 w-5" />{/if}
			</Button>
		</div>
	</div>
</div>

<BottomSheet bind:open={gridOpen} title="Questions">
	<p class="mb-3 text-sm text-muted">{answeredCount} of {total} answered{flagged.length ? ` · ${flagged.length} flagged` : ''}</p>
	<QuestionGrid
		{questions}
		{answers}
		{flagged}
		current={index}
		onjump={(i) => {
			onnavigate(i);
			gridOpen = false;
		}}
	/>
	<Button full class="mt-5" onclick={() => { gridOpen = false; unanswered > 0 ? (submitOpen = true) : onsubmit(); }}>
		Submit exam
	</Button>
</BottomSheet>

<BottomSheet bind:open={submitOpen} title="Submit exam?">
	<p class="text-[15px] text-muted">
		You have <span class="font-semibold text-fg">{unanswered} unanswered</span>
		{unanswered === 1 ? 'question' : 'questions'}. They will count as wrong.
	</p>
	<div class="mt-5 flex flex-col gap-2">
		<Button full onclick={() => { submitOpen = false; onsubmit(); }}>Submit anyway</Button>
		<Button full variant="secondary" onclick={() => { submitOpen = false; gridOpen = true; }}>Review questions</Button>
	</div>
</BottomSheet>

<BottomSheet bind:open={leaveOpen} title="Leave the exam?">
	<p class="text-[15px] text-muted">Your answers are saved and you can resume later — but the timer keeps running.</p>
	<div class="mt-5 flex flex-col gap-2">
		<Button full onclick={() => (leaveOpen = false)}>Keep going</Button>
		<Button full variant="secondary" onclick={() => { leaveOpen = false; onsubmit(); }}>Submit now</Button>
		<Button full variant="danger" onclick={() => { leaveOpen = false; onleave(); }}>Leave for now</Button>
	</div>
</BottomSheet>
