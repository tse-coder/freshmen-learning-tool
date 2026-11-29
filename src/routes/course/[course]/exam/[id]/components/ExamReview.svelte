<script lang="ts">
	import { untrack } from 'svelte';
	import { CircleCheck, CircleX, CircleDashed, ChevronLeft } from 'lucide-svelte';
	import { isCorrect } from '$lib/stores/progress';
	import Chips from '$lib/ui/Chips.svelte';
	import Card from '$lib/ui/Card.svelte';
	import EmptyState from '$lib/ui/EmptyState.svelte';
	import type { ExamQuestion } from '../../../../../../types/types';

	let { questions, answers, onback }: { questions: ExamQuestion[]; answers: Record<string, string>; onback: () => void } =
		$props();

	type Status = 'correct' | 'wrong' | 'skipped';
	const statusOf = (q: ExamQuestion): Status =>
		!answers[q.id] ? 'skipped' : isCorrect(answers[q.id], q.answer) ? 'correct' : 'wrong';

	const items = $derived(questions.map((q, i) => ({ q, n: i + 1, status: statusOf(q) })));
	const counts = $derived({
		wrong: items.filter((i) => i.status === 'wrong').length,
		skipped: items.filter((i) => i.status === 'skipped').length,
		correct: items.filter((i) => i.status === 'correct').length
	});

	// default to the wrong answers once; the user can change it afterwards
	let filter = $state(untrack(() => (counts.wrong ? 'wrong' : 'all')));
	const shown = $derived(filter === 'all' ? items : items.filter((i) => i.status === filter));
</script>

<div class="sticky top-0 z-30 -mx-4 bg-bg/90 px-4 pb-3 backdrop-blur-md" style="padding-top: calc(var(--safe-top) + 0.5rem)">
	<div class="mb-3 flex items-center gap-2">
		<button type="button" aria-label="Back to results" onclick={onback} class="grid h-10 w-10 place-items-center rounded-full bg-surface text-accent">
			<ChevronLeft class="h-6 w-6" />
		</button>
		<h1 class="text-lg font-semibold">Review answers</h1>
	</div>
	<Chips
		bind:value={filter}
		items={[
			{ value: 'all', label: `All ${items.length}` },
			{ value: 'wrong', label: `Wrong ${counts.wrong}` },
			{ value: 'skipped', label: `Skipped ${counts.skipped}` },
			{ value: 'correct', label: `Correct ${counts.correct}` }
		]}
	/>
</div>

{#if shown.length === 0}
	<EmptyState icon={CircleCheck} title="Nothing here" message="No questions in this group." />
{:else}
	<ul class="space-y-3 pb-8">
		{#each shown as { q, n, status } (q.id)}
			<li>
				<Card>
					<div class="mb-2 flex items-center gap-2 text-sm font-semibold">
						{#if status === 'correct'}<CircleCheck class="h-4 w-4 text-success" /><span class="text-success">Correct</span>
						{:else if status === 'wrong'}<CircleX class="h-4 w-4 text-danger" /><span class="text-danger">Wrong</span>
						{:else}<CircleDashed class="h-4 w-4 text-muted" /><span class="text-muted">Skipped</span>{/if}
						<span class="ml-auto text-muted">Q{n}</span>
					</div>
					<p class="text-[15px] leading-snug font-medium">{q.question}</p>
					<dl class="mt-3 space-y-1.5 text-sm">
						{#if status !== 'correct'}
							<div class="flex gap-2"><dt class="w-24 shrink-0 text-muted">Your answer</dt><dd class="{status === 'wrong' ? 'text-danger line-through' : 'text-muted italic'}">{answers[q.id] || 'No answer'}</dd></div>
						{/if}
						<div class="flex gap-2"><dt class="w-24 shrink-0 text-muted">Correct</dt><dd class="font-semibold text-success">{q.answer}</dd></div>
					</dl>
				</Card>
			</li>
		{/each}
	</ul>
{/if}
