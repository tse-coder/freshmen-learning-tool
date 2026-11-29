<script lang="ts">
	let { score, label }: { score: number; label?: string } = $props();
	const tone = $derived(
		score >= 80 ? 'bg-success/15 text-success' : score >= 50 ? 'bg-warning/15 text-warning' : 'bg-danger/15 text-danger'
	);
</script>

<span class="inline-flex h-6 items-center rounded-full px-2 text-xs font-semibold tabular-nums {tone}">
	{label ? `${label} ` : ''}{score}%
</span>
