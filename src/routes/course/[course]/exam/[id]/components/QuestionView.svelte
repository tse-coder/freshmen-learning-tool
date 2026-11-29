<script lang="ts">
	import { Flag, CircleCheck, CircleX } from 'lucide-svelte';
	import { fade } from 'svelte/transition';
	import { isCorrect } from '$lib/stores/progress';
	import type { ExamQuestion } from '../../../../../../types/types';

	interface Props {
		question: ExamQuestion;
		number: number;
		answer: string | undefined;
		flagged: boolean;
		onanswer: (value: string) => void;
		ontoggleflag: () => void;
	}
	let { question, number, answer, flagged, onanswer, ontoggleflag }: Props = $props();

	const LETTERS = 'ABCDEFGH';
	const answered = $derived(answer !== undefined && answer !== '');
	const correct = $derived(answered && isCorrect(answer, question.answer));

	let draft = $state('');
	$effect(() => {
		// reset the input when moving to another question
		question.id;
		draft = '';
	});

	function optionClass(opt: string) {
		if (!answered) return 'border-line bg-surface-solid active:bg-surface-2';
		if (isCorrect(opt, question.answer)) return 'border-success bg-success/12';
		if (opt === answer) return 'border-danger bg-danger/12';
		return 'border-line bg-surface-solid opacity-60';
	}

	function letterClass(opt: string) {
		if (!answered) return 'bg-surface-2 text-muted';
		if (isCorrect(opt, question.answer)) return 'bg-success text-white';
		if (opt === answer) return 'bg-danger text-white';
		return 'bg-surface-2 text-muted';
	}
</script>

<article>
	<div class="mb-3 flex items-center justify-between">
		<span class="text-sm font-semibold text-muted">Question {number}</span>
		<button
			type="button"
			onclick={ontoggleflag}
			aria-pressed={flagged}
			class="flex h-8 items-center gap-1.5 rounded-full px-3 text-sm font-medium transition-colors
				{flagged ? 'bg-warning/15 text-warning' : 'bg-surface text-muted'}"
		>
			<Flag class="h-4 w-4" fill={flagged ? 'currentColor' : 'none'} />
			{flagged ? 'Flagged' : 'Flag'}
		</button>
	</div>

	<h2 class="mb-5 text-[19px] leading-snug font-semibold">{question.question}</h2>

	{#if question.type === 'multiple_choice'}
		<div class="space-y-2.5" role="radiogroup" aria-label="Answer options">
			{#each question.options ?? [] as opt, i (opt)}
				<button
					type="button"
					role="radio"
					aria-checked={answer === opt}
					disabled={answered}
					onclick={() => onanswer(opt)}
					class="flex min-h-14 w-full items-center gap-3 rounded-2xl border-2 px-3 py-2.5 text-left transition-colors {optionClass(opt)}"
				>
					<span class="grid h-8 w-8 shrink-0 place-items-center rounded-lg text-sm font-bold {letterClass(opt)}">
						{LETTERS[i] ?? i + 1}
					</span>
					<span class="flex-1 text-[15px] leading-snug">{opt}</span>
				</button>
			{/each}
		</div>
	{:else if question.type === 'fill_in_blank'}
		<form
			class="flex gap-2"
			onsubmit={(e) => {
				e.preventDefault();
				if (draft.trim()) onanswer(draft.trim());
			}}
		>
			<input
				type="text"
				value={answered ? answer : draft}
				oninput={(e) => (draft = e.currentTarget.value)}
				disabled={answered}
				placeholder="Type your answer"
				enterkeyhint="done"
				autocomplete="off"
				class="h-12 min-w-0 flex-1 rounded-xl border-2 bg-surface-solid px-3 text-[15px] focus:ring-0
					{answered ? (correct ? 'border-success' : 'border-danger') : 'border-line focus:border-accent'}"
			/>
			{#if !answered}
				<button type="submit" disabled={!draft.trim()} class="h-12 rounded-xl bg-accent px-4 font-semibold text-accent-fg disabled:opacity-50">
					Check
				</button>
			{/if}
		</form>
	{:else}
		<p class="text-muted italic">Unsupported question type: {question.type}</p>
	{/if}

	{#if answered}
		<div
			in:fade={{ duration: 150 }}
			class="mt-4 flex items-start gap-2 rounded-xl p-3 text-[15px] {correct ? 'bg-success/12 text-success' : 'bg-danger/12 text-danger'}"
			role="status"
		>
			{#if correct}
				<CircleCheck class="mt-0.5 h-5 w-5 shrink-0" /><span class="font-semibold">Correct!</span>
			{:else}
				<CircleX class="mt-0.5 h-5 w-5 shrink-0" />
				<span><span class="font-semibold">Not quite.</span> Correct answer: <span class="font-semibold">{question.answer}</span></span>
			{/if}
		</div>
	{/if}
</article>
