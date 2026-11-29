<script lang="ts">
	import { onMount, onDestroy } from 'svelte';
	import { goto } from '$app/navigation';
	import {
		addAttempt,
		addRecent,
		attempts,
		bestScores,
		clearSession,
		gradeExam,
		loadSession,
		saveSession,
		type ExamResult,
		type ExamSession
	} from '$lib/stores/progress';
	import { haptic, setClosingConfirmation } from '$lib/telegram';
	import ExamIntro from './components/ExamIntro.svelte';
	import ExamRunner from './components/ExamRunner.svelte';
	import ExamResults from './components/ExamResults.svelte';
	import ExamReview from './components/ExamReview.svelte';

	let { data } = $props();

	const exam = data.exam;
	const questions = data.examQuestions;
	const courseHref = `/course/${data.courseId}`;
	const durationMs = (Number(exam.duration) || 30) * 60_000;

	type Phase = 'intro' | 'running' | 'results' | 'review';
	let phase = $state<Phase>('intro');
	let pending = $state<ExamSession | null>(loadSession(exam.id));

	let answers = $state<Record<string, string>>({});
	let flagged = $state<string[]>([]);
	let index = $state(0);
	let startedAt = 0;
	let endsAt = $state(0);
	let result = $state<ExamResult | null>(null);
	let previousBest = $state<number | undefined>(undefined);

	const myAttempts = $derived($attempts.filter((a) => a.examId === exam.id));
	const best = $derived(bestScores(myAttempts)[exam.id]);

	onMount(() => {
		addRecent({
			key: `exam:${exam.id}`,
			kind: 'exam',
			title: exam.title,
			subtitle: data.courseName,
			href: `${courseHref}/exam/${exam.id}`,
			courseId: data.courseId
		});
	});

	onDestroy(() => setClosingConfirmation(false));

	function persist() {
		saveSession({ examId: exam.id, answers, flagged, index, startedAt, endsAt });
	}

	function begin(session: ExamSession | null) {
		if (session) {
			({ answers, flagged, index, startedAt, endsAt } = session);
			if (endsAt <= Date.now()) return finish();
		} else {
			answers = {};
			flagged = [];
			index = 0;
			startedAt = Date.now();
			endsAt = startedAt + durationMs;
		}
		pending = null;
		result = null;
		phase = 'running';
		persist();
		setClosingConfirmation(true);
		haptic.tap('medium');
		window.scrollTo(0, 0);
	}

	function onanswer(id: string, value: string) {
		if (answers[id]) return; // answers lock after the instant check
		answers = { ...answers, [id]: value };
		const q = questions.find((x) => x.id === id);
		const r = gradeExam(q ? [q] : [], { [id]: value }, 0);
		if (r.correct) haptic.success();
		else haptic.error();
		persist();
	}

	function ontoggleflag(id: string) {
		flagged = flagged.includes(id) ? flagged.filter((f) => f !== id) : [...flagged, id];
		haptic.select();
		persist();
	}

	function onnavigate(i: number) {
		index = i;
		persist();
		window.scrollTo(0, 0);
	}

	function finish() {
		const elapsed = Math.round((Math.min(Date.now(), endsAt) - startedAt) / 1000);
		const r = gradeExam(questions, answers, Math.max(0, elapsed));
		previousBest = best;
		addAttempt({ examId: exam.id, courseId: data.courseId, examTitle: exam.title, ...r });
		clearSession(exam.id);
		pending = null;
		setClosingConfirmation(false);
		result = r;
		phase = 'results';
		haptic.success();
		window.scrollTo(0, 0);
	}

	function leave() {
		persist();
		setClosingConfirmation(false);
		goto(courseHref);
	}
</script>

<svelte:head><title>{exam.title} · FreshHub</title></svelte:head>

{#if phase === 'intro'}
	<ExamIntro
		{exam}
		courseName={data.courseName}
		{courseHref}
		questionCount={questions.length}
		bestScore={best}
		attemptCount={myAttempts.length}
		session={pending}
		onstart={() => begin(null)}
		onresume={() => begin(pending)}
	/>
{:else if phase === 'running'}
	<ExamRunner
		{questions}
		{answers}
		{flagged}
		{index}
		{endsAt}
		{onanswer}
		{ontoggleflag}
		{onnavigate}
		onsubmit={finish}
		onleave={leave}
	/>
{:else if phase === 'results' && result}
	<ExamResults
		{result}
		title={exam.title}
		{previousBest}
		{courseHref}
		onreview={() => {
			phase = 'review';
			window.scrollTo(0, 0);
		}}
		onretake={() => begin(null)}
	/>
{:else if phase === 'review'}
	<ExamReview {questions} {answers} onback={() => (phase = 'results')} />
{/if}
