<script lang="ts">
	import { isCorrect } from '$lib/stores/progress';
	import type { ExamQuestion } from '../../../../../../types/types';

	interface Props {
		questions: ExamQuestion[];
		answers: Record<string, string>;
		flagged: string[];
		current: number;
		onjump: (index: number) => void;
	}
	let { questions, answers, flagged, current, onjump }: Props = $props();

	function cellClass(q: ExamQuestion) {
		const a = answers[q.id];
		if (!a) return 'bg-surface-2 text-fg';
		return isCorrect(a, q.answer) ? 'bg-success/15 text-success' : 'bg-danger/15 text-danger';
	}
</script>

<div class="grid grid-cols-6 gap-2 sm:grid-cols-8">
	{#each questions as q, i (q.id)}
		<button
			type="button"
			onclick={() => onjump(i)}
			aria-label="Question {i + 1}"
			aria-current={i === current ? 'step' : undefined}
			class="relative grid aspect-square place-items-center rounded-xl text-sm font-semibold tabular-nums {cellClass(q)}
				{i === current ? 'ring-2 ring-accent ring-offset-2 ring-offset-surface' : ''}"
		>
			{i + 1}
			{#if flagged.includes(q.id)}
				<span class="absolute top-1 right-1 h-2 w-2 rounded-full bg-warning"></span>
			{/if}
		</button>
	{/each}
</div>

<div class="mt-4 flex flex-wrap gap-x-4 gap-y-2 text-xs text-muted">
	<span class="flex items-center gap-1.5"><span class="h-3 w-3 rounded bg-success/40"></span>Correct</span>
	<span class="flex items-center gap-1.5"><span class="h-3 w-3 rounded bg-danger/40"></span>Wrong</span>
	<span class="flex items-center gap-1.5"><span class="h-3 w-3 rounded bg-surface-2 ring-1 ring-line"></span>Unanswered</span>
	<span class="flex items-center gap-1.5"><span class="h-2 w-2 rounded-full bg-warning"></span>Flagged</span>
</div>
