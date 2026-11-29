<script lang="ts">
	let {
		value,
		class: klass = '',
		tone = 'accent'
	}: { value: number; class?: string; tone?: 'accent' | 'success' | 'warning' | 'danger' } = $props();
	const tones = { accent: 'bg-accent', success: 'bg-success', warning: 'bg-warning', danger: 'bg-danger' };
	const pct = $derived(Math.max(0, Math.min(1, value)) * 100);
</script>

<div
	class="h-1.5 w-full overflow-hidden rounded-full bg-surface-2 {klass}"
	role="progressbar"
	aria-valuemin={0}
	aria-valuemax={100}
	aria-valuenow={Math.round(pct)}
>
	<div class="h-full rounded-full transition-[width] duration-300 {tones[tone]}" style="width: {pct}%"></div>
</div>
